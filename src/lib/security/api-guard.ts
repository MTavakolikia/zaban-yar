/**
 * Reusable API route guard: request IDs, origin validation, body-shape limits,
 * and layered rate limiting (endpoint policy + global per-IP cap).
 *
 * Usage:
 *   const guard = await guardApiRequest(req, 'public-read');
 *   if (!guard.ok) return guard.response;
 */

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { PROXY, LIMITS } from './config';
import { getClientIp } from './ip-address';
import { assertSameOrigin } from './csrf';
import { checkRateLimit, rateLimitHeaders } from './rate-limit';
import type { PolicyName } from './rate-limit/policies';
import { getSessionFromRequest, type SessionPayload } from './session';
import { assertRequestShape } from './validation';
import { hashForLog, logSecurityEvent, requestLogFields } from './logging/security-logger';
import {
  SecurityError,
  ValidationError,
  type SecurityErrorCode,
} from './errors/security-errors';

export interface GuardOptions {
  /** Account identifier (email) for combined IP+account policies. Hashed. */
  account?: string;
  /** Override authenticated user (otherwise derived from the signed token). */
  userId?: string;
  /** Skip the global per-IP cap (rare; e.g. health checks). */
  skipGlobalLimit?: boolean;
  /** Methods allowed for this handler. */
  allowedMethods?: string[];
  /** Allow unsafe requests without Origin (tests/internal jobs only). */
  allowMissingOrigin?: boolean;
}

export type GuardResult =
  | {
      ok: true;
      requestId: string;
      session: SessionPayload | null;
      ip: string;
      limit: { limit: number; remaining: number; resetAt: number };
    }
  | { ok: false; response: Response };

export function getRequestId(request: Request): string {
  const supplied = request.headers.get('x-request-id');
  if (supplied && /^[A-Za-z0-9._-]{8,128}$/.test(supplied)) return supplied;
  return crypto.randomUUID();
}

export function securityErrorResponse(
  error: unknown,
  requestId: string,
  fallbackMessage = 'Request failed'
): Response {
  if (error instanceof SecurityError) {
    const body: Record<string, unknown> = {
      error: error.expose ? error.message : fallbackMessage,
      code: error.code,
      requestId,
    };
    if (error instanceof ValidationError && error.details) body.details = error.details;
    return NextResponse.json(body, {
      status: error.status,
      headers: { ...(error.headers ?? {}), 'Cache-Control': 'no-store' },
    });
  }

  logSecurityEvent('error', 'unhandled_api_error', {
    requestId,
    message: error instanceof Error ? error.message : 'unknown',
  });

  return NextResponse.json(
    { error: 'Internal server error', code: 'INTERNAL_ERROR' as SecurityErrorCode, requestId },
    { status: 500, headers: { 'Cache-Control': 'no-store' } }
  );
}

function rateLimitedResponse(
  requestId: string,
  result: ReturnType<typeof rateLimitHeaders>,
  policy: string
): Response {
  return NextResponse.json(
    {
      error: 'Too many requests. Please slow down and retry later.',
      code: 'RATE_LIMITED',
      requestId,
    },
    {
      status: 429,
      headers: {
        ...result,
        'Cache-Control': 'no-store',
        'X-RateLimit-Policy': policy,
      },
    }
  );
}

export async function guardApiRequest(
  request: NextRequest | Request,
  policyName: PolicyName,
  options: GuardOptions = {}
): Promise<GuardResult> {
  const requestId = getRequestId(request);

  try {
    assertRequestShape(request);

    if (options.allowedMethods && !options.allowedMethods.includes(request.method.toUpperCase())) {
      throw new SecurityError('Method not allowed', {
        status: 405,
        code: 'METHOD_NOT_ALLOWED',
        headers: { Allow: options.allowedMethods.join(', ') },
      });
    }

    try {
      assertSameOrigin(request, { allowMissingOrigin: options.allowMissingOrigin });
    } catch (error) {
      logSecurityEvent('warn', 'csrf_rejected', {
        ...requestLogFields({
          requestId,
          method: request.method,
          path: new URL(request.url).pathname,
          ip: getClientIp(request, PROXY.trustedHops).ip,
          userAgent: request.headers.get('user-agent'),
        }),
        origin: request.headers.get('origin'),
        reason: error instanceof Error ? error.message : 'origin mismatch',
      });
      throw error;
    }

    const session = await getSessionFromRequest(request);
    const ip = getClientIp(request, PROXY.trustedHops).ip;
    const userId = options.userId ?? session?.sub;
    const accountKey = options.account ? await hashForLog(options.account.toLowerCase()) : undefined;

    if (!options.skipGlobalLimit) {
      const global = await checkRateLimit('global-api', { ip, userId });
      if (!global.allowed) {
        return {
          ok: false,
          response: rateLimitedResponse(requestId, rateLimitHeaders(global), global.policy.name),
        };
      }
    }

    const result = await checkRateLimit(policyName, {
      ip,
      userId,
      account: accountKey,
      sessionId: session?.sid,
    });

    if (!result.allowed) {
      logSecurityEvent('warn', 'rate_limit_rejected', {
        ...requestLogFields({
          requestId,
          method: request.method,
          path: new URL(request.url).pathname,
          ip,
          userAgent: request.headers.get('user-agent'),
          userId,
        }),
        policy: policyName,
        dimension: result.exceededDimension,
        degraded: result.degraded,
      });
      return {
        ok: false,
        response: rateLimitedResponse(requestId, rateLimitHeaders(result), result.policy.name),
      };
    }

    return {
      ok: true,
      requestId,
      session,
      ip,
      limit: {
        limit: result.limit,
        remaining: result.remaining,
        resetAt: result.resetAt,
      },
    };
  } catch (error) {
    return { ok: false, response: securityErrorResponse(error, requestId) };
  }
}

/** Attach request-correlation and rate-limit metadata to a successful response. */
export function withSecurityMeta(
  response: Response,
  guard: Extract<GuardResult, { ok: true }>,
  extraHeaders: Record<string, string> = {}
): Response {
  const headers = new Headers(response.headers);
  headers.set('X-Request-Id', guard.requestId);
  headers.set('X-RateLimit-Limit', String(guard.limit.limit));
  headers.set('X-RateLimit-Remaining', String(guard.limit.remaining));
  for (const [key, value] of Object.entries(extraHeaders)) headers.set(key, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/**
 * Body size ceiling for JSON endpoints. Kept separate from readJson so routes
 * that do not use Zod can still enforce a cap.
 */
export const BODY_LIMITS = LIMITS.bodyBytes;
