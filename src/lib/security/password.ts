/**
 * Server-only password hashing helpers.
 *
 * Uses Node's built-in scrypt KDF (memory-hard, recommended by OWASP as an
 * acceptable Argon2id alternative when Argon2 is unavailable). No third-party
 * cryptography dependency is introduced.
 *
 * Format: scrypt$N$r$p$<salt-b64>$<hash-b64>
 */

import { randomBytes, scrypt as scryptCallback, timingSafeEqual, type ScryptOptions } from 'node:crypto';
import { AUTH } from './config';

function scryptAsync(
  password: string,
  salt: Buffer,
  keyLength: number,
  options: ScryptOptions
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, keyLength, options, (error, derived) => {
      if (error) reject(error);
      else resolve(derived as Buffer);
    });
  });
}

const MAX_PASSWORD_LENGTH = AUTH.password.maxLength;

function parseStoredHash(stored: string): {
  N: number;
  r: number;
  p: number;
  salt: Buffer;
  hash: Buffer;
} | null {
  const parts = stored.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return null;
  const N = Number.parseInt(parts[1], 10);
  const r = Number.parseInt(parts[2], 10);
  const p = Number.parseInt(parts[3], 10);
  if (!Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p)) return null;
  // Bound parameters so a corrupted/attacker-supplied hash cannot exhaust CPU.
  if (N < 4096 || N > 1_048_576 || (N & (N - 1)) !== 0) return null;
  if (r < 1 || r > 32 || p < 1 || p > 16) return null;
  try {
    const salt = Buffer.from(parts[4], 'base64');
    const hash = Buffer.from(parts[5], 'base64');
    if (salt.length < 8 || salt.length > 64) return null;
    if (hash.length < 32 || hash.length > 128) return null;
    return { N, r, p, salt, hash };
  } catch {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  if (password.length > MAX_PASSWORD_LENGTH) {
    throw new Error('Password is too long');
  }
  const salt = randomBytes(AUTH.scrypt.saltBytes);
  const derived = (await scryptAsync(password.normalize('NFKC'), salt, AUTH.scrypt.keyLength, {
    N: AUTH.scrypt.N,
    r: AUTH.scrypt.r,
    p: AUTH.scrypt.p,
    maxmem: 128 * AUTH.scrypt.N * AUTH.scrypt.r * 2,
  })) as Buffer;
  return [
    'scrypt',
    AUTH.scrypt.N,
    AUTH.scrypt.r,
    AUTH.scrypt.p,
    salt.toString('base64'),
    derived.toString('base64'),
  ].join('$');
}

export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
  if (!stored || password.length > MAX_PASSWORD_LENGTH) return false;
  const parsed = parseStoredHash(stored);
  if (!parsed) return false;
  try {
    const derived = (await scryptAsync(password.normalize('NFKC'), parsed.salt, parsed.hash.length, {
      N: parsed.N,
      r: parsed.r,
      p: parsed.p,
      maxmem: 128 * parsed.N * parsed.r * 2,
    })) as Buffer;
    if (derived.length !== parsed.hash.length) return false;
    return timingSafeEqual(derived, parsed.hash);
  } catch {
    return false;
  }
}

/**
 * Always perform a comparable amount of work for unknown accounts so login
 * response timing does not reveal whether an email exists.
 */
export async function dummyPasswordVerification(password: string): Promise<void> {
  await verifyPassword(password, null);
  try {
    const salt = Buffer.alloc(AUTH.scrypt.saltBytes, 7);
    await scryptAsync(password.slice(0, 128).normalize('NFKC'), salt, AUTH.scrypt.keyLength, {
      N: AUTH.scrypt.N,
      r: AUTH.scrypt.r,
      p: AUTH.scrypt.p,
      maxmem: 128 * AUTH.scrypt.N * AUTH.scrypt.r * 2,
    });
  } catch {
    /* timing equalisation only */
  }
}

export interface PasswordPolicyResult {
  ok: boolean;
  errors: string[];
}

export function validatePasswordStrength(password: string): PasswordPolicyResult {
  const errors: string[] = [];
  if (password.length < AUTH.password.minLength) {
    errors.push(`Password must be at least ${AUTH.password.minLength} characters`);
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    errors.push(`Password must be at most ${MAX_PASSWORD_LENGTH} characters`);
  }
  const classes = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((re) => re.test(password));
  if (classes.length < 3) {
    errors.push('Password must contain at least three of: lowercase, uppercase, digit, symbol');
  }
  if (/^(.)\1+$/.test(password)) {
    errors.push('Password is too repetitive');
  }
  return { ok: errors.length === 0, errors };
}
