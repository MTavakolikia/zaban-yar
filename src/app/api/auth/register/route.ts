import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { guardApiRequest, securityErrorResponse } from '@/lib/security/api-guard';
import { readJson, commonSchemas } from '@/lib/security/validation';
import { signSessionToken, sessionCookie } from '@/lib/security/session';
import { hashPassword, validatePasswordStrength } from '@/lib/security/password';
import { withAuthConcurrency } from '@/lib/security/concurrency';
import { logSecurityEvent, hashForLog, requestLogFields } from '@/lib/security/logging/security-logger';
import { audit } from '@/lib/security/logging/audit-logger';
import { SecurityError, ValidationError } from '@/lib/security/errors/security-errors';
import { LIMITS } from '@/lib/security/config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const registerSchema = z.object({
  name: commonSchemas.name,
  email: commonSchemas.email,
  phone: z
    .string()
    .trim()
    .max(32)
    .regex(/^[+0-9 ()-]{6,32}$/, 'Invalid phone number')
    .optional(),
  password: z.string().min(8).max(128),
});

export async function POST(request: Request) {
  const guard = await guardApiRequest(request, 'auth-register', {
    allowedMethods: ['POST'],
  });
  if (!guard.ok) return guard.response;
  const requestId = guard.requestId;

  try {
    const body = await readJson(request, registerSchema, {
      maxBytes: LIMITS.bodyBytes.auth,
    });

    const strength = validatePasswordStrength(body.password);
    if (!strength.ok) {
      throw new ValidationError('Password does not meet the security policy', strength.errors);
    }

    const existing = await db.user.findUnique({
      where: { email: body.email },
      select: { id: true },
    });
    if (existing) {
      // Do not confirm whether the account exists to anonymous callers beyond
      // the unavoidable conflict response; log for abuse detection.
      logSecurityEvent('warn', 'registration_duplicate', {
        ...requestLogFields({
          requestId,
          method: 'POST',
          path: '/api/auth/register',
          ip: guard.ip,
          userAgent: request.headers.get('user-agent'),
        }),
        account: await hashForLog(body.email),
      });
      throw new SecurityError('An account with this email already exists', {
        status: 409,
        code: 'INVALID_REQUEST',
      });
    }

    const passwordHash = await withAuthConcurrency(() => hashPassword(body.password));

    const user = await db.user.create({
      data: {
        email: body.email,
        name: body.name,
        phone: body.phone ?? null,
        passwordHash,
        role: 'STUDENT',
        isActive: true,
        isVerified: false,
        locale: 'fa',
        studentProfile: { create: {} },
      },
      select: { id: true, email: true, name: true, role: true },
    });

    const token = await signSessionToken({ id: user.id, role: user.role });
    audit({
      userId: user.id,
      action: 'auth.registered',
      resource: 'user',
      resourceId: user.id,
      request,
    });

    const response = NextResponse.json(
      {
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
        requestId,
      },
      { status: 201 }
    );
    response.headers.set('Set-Cookie', sessionCookie(token));
    response.headers.set('Cache-Control', 'no-store');
    response.headers.set('X-Request-Id', requestId);
    return response;
  } catch (error) {
    return securityErrorResponse(error, requestId);
  }
}
