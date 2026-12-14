import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { guardApiRequest, securityErrorResponse, getRequestId } from '@/lib/security/api-guard';
import { readJson, commonSchemas } from '@/lib/security/validation';
import { signSessionToken, sessionCookie } from '@/lib/security/session';
import { verifyPassword, dummyPasswordVerification } from '@/lib/security/password';
import { withAuthConcurrency } from '@/lib/security/concurrency';
import { logSecurityEvent, hashForLog, requestLogFields } from '@/lib/security/logging/security-logger';
import { audit } from '@/lib/security/logging/audit-logger';
import { UnauthorizedError, RateLimitError } from '@/lib/security/errors/security-errors';
import { LIMITS, AUTH } from '@/lib/security/config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const loginSchema = z.object({
  email: commonSchemas.email,
  password: z.string().min(1).max(128),
  remember: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  const guard = await guardApiRequest(request, 'auth-login', {
    allowedMethods: ['POST'],
  });
  if (!guard.ok) return guard.response;
  const requestId = guard.requestId;

  try {
    const body = await readJson(request, loginSchema, {
      maxBytes: LIMITS.bodyBytes.auth,
    });

    const user = await db.user.findUnique({
      where: { email: body.email },
      select: {
        id: true,
        email: true,
        name: true,
        displayName: true,
        role: true,
        isActive: true,
        passwordHash: true,
      },
    });

    // Always perform comparable work so unknown accounts and disabled accounts
    // are indistinguishable from wrong passwords by timing.
    const passwordOk = await withAuthConcurrency(async () => {
      if (!user || !user.isActive || !user.passwordHash) {
        // Development-only demo accounts created by the seed script have no
        // password hash. The bypass requires an explicit opt-in flag, a
        // non-production environment, a seeded domain and the dev password.
        if (
          AUTH.devBypass &&
          user &&
          user.isActive &&
          !user.passwordHash &&
          user.email.endsWith('@zabanyar.com') &&
          body.password === (process.env.ZABANYAR_DEV_PASSWORD ?? 'demo-password')
        ) {
          return true;
        }
        await dummyPasswordVerification(body.password);
        return false;
      }
      return verifyPassword(body.password, user.passwordHash);
    });

    if (!user || !user.isActive || !passwordOk) {
      logSecurityEvent('warn', 'login_failed', {
        ...requestLogFields({
          requestId,
          method: 'POST',
          path: '/api/auth/login',
          ip: guard.ip,
          userAgent: request.headers.get('user-agent'),
        }),
        account: await hashForLog(body.email),
      });
      audit({
        action: 'auth.login_failed',
        resource: 'session',
        request,
        metadata: { accountHash: await hashForLog(body.email) },
      });
      throw new UnauthorizedError('Invalid email or password');
    }

    const ttlSeconds = body.remember ? 60 * 60 * 24 * 30 : undefined;
    const token = await signSessionToken(
      { id: user.id, role: user.role },
      ttlSeconds ? { ttlSeconds } : {}
    );

    await db.user
      .update({ where: { id: user.id }, data: { lastLoginAt: new Date() } })
      .catch(() => undefined);

    audit({
      userId: user.id,
      action: 'auth.login_succeeded',
      resource: 'session',
      request,
    });

    const response = NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name ?? user.displayName ?? null,
          role: user.role,
        },
        requestId,
      },
      { status: 200 }
    );
    response.headers.set('Set-Cookie', sessionCookie(token));
    response.headers.set('Cache-Control', 'no-store');
    response.headers.set('X-Request-Id', requestId);
    return response;
  } catch (error) {
    if (error instanceof RateLimitError) {
      return securityErrorResponse(error, requestId);
    }
    return securityErrorResponse(error, requestId);
  }
}

export async function GET() {
  const requestId = getRequestId(new Request('http://localhost/api/auth/login'));
  return NextResponse.json(
    { error: 'Method not allowed', code: 'METHOD_NOT_ALLOWED', requestId },
    { status: 405, headers: { Allow: 'POST' } }
  );
}
