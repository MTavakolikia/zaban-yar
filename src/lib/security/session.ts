/**
 * Stateless, signed session tokens.
 *
 * Format: `v1.<base64url(payload)>.<base64url(HMAC-SHA256)>`
 *
 * The token is only ever stored in an HttpOnly cookie. The previous
 * implementation accepted unsigned base64 JSON / raw user IDs, which allowed
 * trivial account impersonation. Tokens are now signed and verified with
 * Web Crypto so the same implementation works in Node and Edge runtimes.
 */

import { SESSION, APP_URL, IS_PRODUCTION } from './config';

const TOKEN_VERSION = 'v1';
const encoder = new TextEncoder();
const decoder = new TextDecoder();

export interface SessionPayload {
  /** User ID. */
  sub: string;
  /** Primary role at issue time (authorization still re-checks the DB). */
  role: string;
  /** Session ID, used for rotation/audit correlation. */
  sid: string;
  /** Issued at (unix seconds). */
  iat: number;
  /** Expires at (unix seconds). */
  exp: number;
  /** Token version. */
  v: typeof TOKEN_VERSION;
}

let cachedSecret: string | null = null;
let cachedPreviousSecret: string | null = null;

function readSecret(): string {
  if (cachedSecret) return cachedSecret;
  const secret = (process.env.SESSION_SECRET ?? process.env.BETTER_AUTH_SECRET ?? '').trim();
  if (secret.length >= 32 && !secret.includes('change-me')) {
    cachedSecret = secret;
    return secret;
  }
  if (IS_PRODUCTION) {
    throw new Error(
      'SESSION_SECRET must be set to a random value of at least 32 characters in production.'
    );
  }
  // Development-only fallback. Never used in production (assertProductionEnvironment
  // also blocks startup without a real secret).
  cachedSecret = 'development-only-insecure-session-secret-change-me';
  return cachedSecret;
}

function readPreviousSecret(): string | null {
  if (cachedPreviousSecret !== null) return cachedPreviousSecret || null;
  const value = (process.env.SESSION_SECRET_PREVIOUS ?? '').trim();
  cachedPreviousSecret = value.length >= 32 ? value : '';
  return cachedPreviousSecret || null;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') +
    '='.repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function toBase64UrlJson(value: unknown): string {
  return bytesToBase64Url(encoder.encode(JSON.stringify(value)));
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function sign(secret: string, payloadPart: string): Promise<string> {
  const key = await importHmacKey(secret);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadPart));
  return bytesToBase64Url(new Uint8Array(signature));
}

async function verifySignature(
  secret: string,
  payloadPart: string,
  signaturePart: string
): Promise<boolean> {
  try {
    const key = await importHmacKey(secret);
    return await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlToBytes(signaturePart),
      encoder.encode(payloadPart)
    );
  } catch {
    return false;
  }
}

function isSessionPayload(value: unknown): value is SessionPayload {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.sub === 'string' &&
    record.sub.length > 0 &&
    record.sub.length <= 128 &&
    typeof record.role === 'string' &&
    record.role.length > 0 &&
    record.role.length <= 32 &&
    typeof record.sid === 'string' &&
    record.sid.length >= 8 &&
    record.sid.length <= 128 &&
    typeof record.iat === 'number' &&
    Number.isFinite(record.iat) &&
    typeof record.exp === 'number' &&
    Number.isFinite(record.exp) &&
    record.v === TOKEN_VERSION
  );
}

export function createSessionId(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

export async function signSessionToken(
  user: { id: string; role: string },
  options: { ttlSeconds?: number; now?: number } = {}
): Promise<string> {
  const now = options.now ?? Math.floor(Date.now() / 1000);
  const ttl = options.ttlSeconds ?? SESSION.ttlSeconds;
  const payload: SessionPayload = {
    sub: user.id,
    role: user.role,
    sid: createSessionId(),
    iat: now,
    exp: now + ttl,
    v: TOKEN_VERSION,
  };
  const payloadPart = `${TOKEN_VERSION}.${toBase64UrlJson(payload)}`;
  const signature = await sign(readSecret(), payloadPart);
  return `${payloadPart}.${signature}`;
}

export async function verifySessionToken(
  token: string | null | undefined,
  options: { now?: number } = {}
): Promise<SessionPayload | null> {
  if (!token || token.length > 4096) return null;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== TOKEN_VERSION) return null;
  const [, payloadPart, signaturePart] = parts;

  const payloadPartWithVersion = `${parts[0]}.${payloadPart}`;
  let valid = await verifySignature(readSecret(), payloadPartWithVersion, signaturePart);
  if (!valid) {
    const previous = readPreviousSecret();
    if (previous) {
      valid = await verifySignature(previous, payloadPartWithVersion, signaturePart);
    }
  }
  if (!valid) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(decoder.decode(base64UrlToBytes(payloadPart)));
  } catch {
    return null;
  }
  if (!isSessionPayload(parsed)) return null;

  const now = options.now ?? Math.floor(Date.now() / 1000);
  const maxFutureSkew = 60;
  if (parsed.exp <= now) return null;
  if (parsed.iat > now + maxFutureSkew) return null;
  if (parsed.exp - parsed.iat > SESSION.ttlSeconds + maxFutureSkew) return null;

  return parsed;
}

/** Read the raw session token from a Cookie header / Request. */
export function readSessionCookie(request: Pick<Request, 'headers'>): string | null {
  const header = request.headers.get('cookie');
  if (!header) return null;
  for (const entry of header.split(';')) {
    const separator = entry.indexOf('=');
    if (separator === -1) continue;
    const name = entry.slice(0, separator).trim();
    if (name !== SESSION.cookieName) continue;
    const raw = entry.slice(separator + 1).trim();
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }
  return null;
}

/** Verify the token only (no database round-trip). */
export async function getSessionFromRequest(
  request: Pick<Request, 'headers'>
): Promise<SessionPayload | null> {
  return verifySessionToken(readSessionCookie(request));
}

export function sessionCookie(token: string): string {
  const secure = IS_PRODUCTION || APP_URL.startsWith('https://');
  const attributes = [
    `${SESSION.cookieName}=${encodeURIComponent(token)}`,
    `Path=${SESSION.cookiePath}`,
    `Max-Age=${SESSION.ttlSeconds}`,
    `SameSite=${SESSION.sameSite === 'lax' ? 'Lax' : SESSION.sameSite === 'strict' ? 'Strict' : 'None'}`,
    'HttpOnly',
  ];
  if (secure) attributes.push('Secure');
  return attributes.join('; ');
}

export function clearedSessionCookie(): string {
  const attributes = [
    `${SESSION.cookieName}=`,
    `Path=${SESSION.cookiePath}`,
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
    `SameSite=${SESSION.sameSite === 'lax' ? 'Lax' : SESSION.sameSite === 'strict' ? 'Strict' : 'None'}`,
    'HttpOnly',
  ];
  if (IS_PRODUCTION || APP_URL.startsWith('https://')) attributes.push('Secure');
  return attributes.join('; ');
}
