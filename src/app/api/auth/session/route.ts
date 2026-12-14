import { NextResponse } from 'next/server';
import { guardApiRequest, securityErrorResponse } from '@/lib/security/api-guard';
import { getSessionUser } from '@/lib/security/authorization';
import { clearedSessionCookie } from '@/lib/security/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const guard = await guardApiRequest(request, 'auth-session', {
    allowedMethods: ['GET'],
  });
  if (!guard.ok) return guard.response;

  try {
    const user = await getSessionUser(request);

    if (!user) {
      const response = NextResponse.json(
        { user: null, requestId: guard.requestId },
        { status: 200 }
      );
      response.headers.set('Cache-Control', 'no-store');
      response.headers.set('X-Request-Id', guard.requestId);
      // If a token was presented but no longer resolves (revoked/deactivated),
      // clear the stale cookie.
      if (guard.session) response.headers.set('Set-Cookie', clearedSessionCookie());
      return response;
    }

    const response = NextResponse.json(
      { user, requestId: guard.requestId },
      { status: 200 }
    );
    response.headers.set('Cache-Control', 'no-store');
    response.headers.set('X-Request-Id', guard.requestId);
    return response;
  } catch (error) {
    return securityErrorResponse(error, guard.requestId);
  }
}
