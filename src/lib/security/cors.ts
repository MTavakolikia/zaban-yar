/**
 * Explicit CORS policy.
 *
 * The application is same-origin only by default. Cross-origin browsers receive
 * no `Access-Control-Allow-Origin` header unless the origin is on the
 * allow-list (ALLOWED_ORIGINS). Credentials are never combined with `*`.
 *
 * CORS is not an authentication or authorization mechanism; it only controls
 * which browser origins may read responses.
 */

import { ALLOWED_ORIGINS } from './config';
import { isAllowedOrigin } from './csrf';

export interface CorsOptions {
  methods?: string[];
  headers?: string[];
  maxAgeSeconds?: number;
}

const DEFAULT_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];
const DEFAULT_HEADERS = [
  'Content-Type',
  'Authorization',
  'X-Request-Id',
  'X-CSRF-Token',
  'Accept',
];

export function corsHeaders(
  request: Pick<Request, 'headers'>,
  options: CorsOptions = {}
): Record<string, string> {
  const origin = request.headers.get('origin');
  if (!origin || !isAllowedOrigin(origin)) {
    // Do not emit ACAO for unknown origins. Include Vary so caches never serve
    // one origin's response to another.
    return { Vary: 'Origin' };
  }

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': (options.methods ?? DEFAULT_METHODS).join(', '),
    'Access-Control-Allow-Headers': (options.headers ?? DEFAULT_HEADERS).join(', '),
    'Access-Control-Max-Age': String(options.maxAgeSeconds ?? 600),
    Vary: 'Origin',
  };
}

/** Response for CORS preflight requests. */
export function corsPreflightResponse(
  request: Pick<Request, 'headers'>,
  options: CorsOptions = {}
): Response {
  return new Response(null, {
    status: 204,
    headers: {
      ...corsHeaders(request, options),
      'Cache-Control': 'no-store',
    },
  });
}

/** For diagnostics/tests. */
export function allowedCorsOrigins(): readonly string[] {
  return ALLOWED_ORIGINS;
}
