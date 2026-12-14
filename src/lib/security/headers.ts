/**
 * Security headers and Content Security Policy.
 *
 * CSP is nonce-based for document responses. Next.js reads the CSP request
 * header (set by middleware) and automatically applies the nonce to its own
 * scripts; application inline scripts read `x-nonce` and set it explicitly.
 */

import { APP_URL, CSP, IS_PRODUCTION, NODE_ENV } from './config';

export function createNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export interface CspOptions {
  nonce: string;
  development?: boolean;
}

export function buildContentSecurityPolicy({ nonce, development }: CspOptions): string {
  const dev = development ?? NODE_ENV === 'development';
  const scriptSrc = ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'"];
  if (dev) scriptSrc.push("'unsafe-eval'");

  const connectSrc = ["'self'"];
  if (dev) connectSrc.push('ws:', 'wss:');
  if (APP_URL.startsWith('https://')) connectSrc.push(APP_URL);

  const directives: string[] = [
    "default-src 'self'",
    `script-src ${scriptSrc.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src ${connectSrc.join(' ')}`,
    "media-src 'self' https:",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "frame-src 'none'",
  ];

  if (IS_PRODUCTION) directives.push('upgrade-insecure-requests');
  if (CSP.reportUri) {
    directives.push(`report-uri ${CSP.reportUri}`);
    directives.push(`report-to csp-endpoint`);
  }

  return directives.join('; ');
}

export interface SecurityHeaderOptions {
  nonce?: string;
  /** Whether the response is an HTML document. */
  html?: boolean;
  development?: boolean;
}

export function securityHeaders(options: SecurityHeaderOptions = {}): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy':
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=(), interest-cohort=()',
    'X-Frame-Options': 'DENY',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-DNS-Prefetch-Control': 'off',
    'X-Permitted-Cross-Domain-Policies': 'none',
    'X-Download-Options': 'noopen',
  };

  if (IS_PRODUCTION || APP_URL.startsWith('https://')) {
    headers['Strict-Transport-Security'] = 'max-age=63072000; includeSubDomains; preload';
  }

  if (options.html && options.nonce) {
    headers['Content-Security-Policy'] = buildContentSecurityPolicy({
      nonce: options.nonce,
      development: options.development,
    });
    if (CSP.reportUri) {
      headers['Reporting-Endpoints'] = `csp-endpoint="${CSP.reportUri}"`;
    }
  }

  return headers;
}

/** Apply headers to an existing Response (mutates when possible). */
export function applySecurityHeaders(
  response: Response,
  options: SecurityHeaderOptions = {}
): Response {
  const headers = securityHeaders(options);
  for (const [key, value] of Object.entries(headers)) {
    response.headers.set(key, value);
  }
  // Do not advertise framework/server details.
  response.headers.delete('x-powered-by');
  response.headers.delete('server');
  return response;
}
