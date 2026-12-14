/**
 * CSRF / cross-origin request protection.
 *
 * Primary controls:
 *  - HttpOnly + SameSite=Lax session cookie (see session.ts).
 *  - Origin / Sec-Fetch-Site / Referer validation on every unsafe method.
 *  - Explicit CORS allow-list (see cors.ts) with no wildcard credentials.
 *
 * This check is applied in middleware (all routes) and again inside sensitive
 * route handlers as defence in depth.
 */

import { ALLOWED_ORIGINS } from './config';
import { CsrfError } from './errors/security-errors';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS', 'TRACE']);

export function isUnsafeMethod(method: string): boolean {
  return !SAFE_METHODS.has(method.toUpperCase());
}

function normaliseOrigin(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function isAllowedOrigin(origin: string | null): boolean {
  const normalised = normaliseOrigin(origin);
  if (!normalised) return false;
  if (ALLOWED_ORIGINS.includes(normalised)) return true;
  // Reject lookalike origins such as https://app.example.com.attacker.tld.
  return false;
}

export interface CsrfCheckOptions {
  /** Skip for non-browser internal calls (never enable in production routes). */
  allowMissingOrigin?: boolean;
}

/**
 * Throws CsrfError when an unsafe request is not demonstrably same-origin.
 */
export function assertSameOrigin(
  request: Pick<Request, 'method' | 'headers'>,
  options: CsrfCheckOptions = {}
): void {
  if (!isUnsafeMethod(request.method)) return;

  const origin = request.headers.get('origin');
  if (origin) {
    if (!isAllowedOrigin(origin)) {
      throw new CsrfError('Request origin is not allowed');
    }
    return;
  }

  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite) {
    if (fetchSite === 'cross-site') {
      throw new CsrfError('Cross-site request rejected');
    }
    if (fetchSite === 'same-origin' || fetchSite === 'same-site' || fetchSite === 'none') {
      return;
    }
  }

  const referer = request.headers.get('referer');
  if (referer) {
    if (!isAllowedOrigin(referer)) {
      throw new CsrfError('Referer origin is not allowed');
    }
    return;
  }

  // Cookie-authenticated browser requests should always carry an Origin or
  // Sec-Fetch-Site header. Missing both is suspicious unless explicitly allowed
  // (e.g. same-origin server-side calls in tests).
  const hasCookie = request.headers.get('cookie')?.includes('__session=') ?? false;
  if (hasCookie && !options.allowMissingOrigin) {
    throw new CsrfError('Missing origin information on a state-changing request');
  }
}

export function isTrustedOrigin(origin: string | null): boolean {
  return isAllowedOrigin(origin);
}
