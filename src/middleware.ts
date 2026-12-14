import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION, IS_PRODUCTION } from '@/lib/security/config';
import { readSessionCookie, verifySessionToken } from '@/lib/security/session';
import { assertSameOrigin, isUnsafeMethod } from '@/lib/security/csrf';
import { buildContentSecurityPolicy, createNonce, securityHeaders } from '@/lib/security/headers';
import { logSecurityEvent } from '@/lib/security/logging/security-logger';

/**
 * Edge middleware.
 *
 * This is a defence-in-depth layer; route handlers still re-verify the signed
 * session and enforce authorization against the database. Middleware never
 * treats cookie presence alone as authentication.
 */

function wantsHtml(request: NextRequest): boolean {
  const accept = request.headers.get('accept') ?? '';
  return accept.includes('text/html') || accept.includes('application/xhtml+xml');
}

function apiError(status: number, code: string, message: string): NextResponse {
  return NextResponse.json(
    { error: message, code },
    { status, headers: { 'Cache-Control': 'no-store' } }
  );
}

async function handleApi(request: NextRequest): Promise<NextResponse> {
  const requestHeaders = new Headers(request.headers);
  const requestId = requestHeaders.get('x-request-id') ?? crypto.randomUUID();
  requestHeaders.set('x-request-id', requestId);

  if (isUnsafeMethod(request.method)) {
    try {
      assertSameOrigin(request);
    } catch (error) {
      logSecurityEvent('warn', 'csrf_rejected', {
        requestId,
        method: request.method,
        path: request.nextUrl.pathname,
        origin: request.headers.get('origin'),
        secFetchSite: request.headers.get('sec-fetch-site'),
        reason: error instanceof Error ? error.message : 'origin mismatch',
      });
      const response = apiError(403, 'INVALID_ORIGIN', 'Cross-origin request rejected');
      response.headers.set('X-Request-Id', requestId);
      return response;
    }
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('X-Request-Id', requestId);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api/')) {
    return handleApi(request);
  }

  const requestHeaders = new Headers(request.headers);
  const nonce = createNonce();
  const csp = buildContentSecurityPolicy({ nonce });
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('x-request-id', requestHeaders.get('x-request-id') ?? crypto.randomUUID());
  // Next.js extracts the nonce from this header and applies it to framework
  // scripts. Application scripts read `x-nonce` explicitly.
  requestHeaders.set('Content-Security-Policy', csp);

  if (pathname.startsWith('/dashboard')) {
    const cookieToken = request.cookies.get(SESSION.cookieName)?.value ?? readSessionCookie(request);
    const session = await verifySessionToken(cookieToken);

    if (!session) {
      const loginUrl = new URL('/', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      const redirect = NextResponse.redirect(loginUrl);
      redirect.headers.set('Cache-Control', 'no-store');
      if (cookieToken) {
        redirect.headers.append(
          'Set-Cookie',
          `${SESSION.cookieName}=; Path=/; Max-Age=0; SameSite=Lax; HttpOnly${IS_PRODUCTION ? '; Secure' : ''}`
        );
      }
      return redirect;
    }
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });

  if (wantsHtml(request)) {
    const headers = securityHeaders({ nonce, html: true });
    for (const [key, value] of Object.entries(headers)) {
      response.headers.set(key, value);
    }
  } else {
    const headers = securityHeaders({ html: false });
    for (const [key, value] of Object.entries(headers)) {
      response.headers.set(key, value);
    }
  }

  response.headers.delete('x-powered-by');
  return response;
}

export const config = {
  matcher: [
    /*
     * Run on everything except Next.js static assets, image optimisation,
     * favicons and common public files. API routes are included so CSRF and
     * request correlation apply to every endpoint.
     */
    '/((?!_next/static|_next/image|_next/webpack-hmr|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico|css|js|map|txt|xml|woff|woff2|ttf|otf)$).*)',
  ],
};
