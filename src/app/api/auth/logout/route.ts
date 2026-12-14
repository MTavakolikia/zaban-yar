import { NextResponse } from 'next/server';
import { guardApiRequest, securityErrorResponse } from '@/lib/security/api-guard';
import { clearedSessionCookie } from '@/lib/security/session';
import { audit } from '@/lib/security/logging/audit-logger';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const guard = await guardApiRequest(request, 'auth-session', {
    allowedMethods: ['POST'],
  });
  if (!guard.ok) return guard.response;

  try {
    audit({
      userId: guard.session?.sub ?? null,
      action: 'auth.logout',
      resource: 'session',
      request,
    });

    const response = NextResponse.json(
      { ok: true, requestId: guard.requestId },
      { status: 200 }
    );
    response.headers.set('Set-Cookie', clearedSessionCookie());
    response.headers.set('Cache-Control', 'no-store');
    response.headers.set('X-Request-Id', guard.requestId);
    return response;
  } catch (error) {
    return securityErrorResponse(error, guard.requestId);
  }
}
