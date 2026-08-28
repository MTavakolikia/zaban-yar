import { NextResponse } from 'next/server';
import { isAuthConfigured, authPublicEndpoints } from '@/lib/auth';

/**
 * GET /api/auth/[...all]
 * Placeholder auth handler. When Better Auth is installed and configured,
 * replace the body of this handler with:
 *
 *   import { auth } from '@/lib/auth';
 *   import { toNextJsHandler } from 'better-auth/next-js';
 *   export const { GET, POST } = toNextJsHandler(auth);
 */
export async function GET() {
  if (!isAuthConfigured()) {
    return NextResponse.json(
      {
        message: 'Authentication is not configured yet',
        endpoints: authPublicEndpoints,
        setup: 'Install better-auth and set BETTER_AUTH_SECRET in .env',
      },
      { status: 503 }
    );
  }

  return NextResponse.json({ message: 'Auth endpoint (configure better-auth to activate)' });
}

export async function POST() {
  if (!isAuthConfigured()) {
    return NextResponse.json(
      {
        error: 'Authentication not configured',
        code: 'AUTH_NOT_CONFIGURED',
      },
      { status: 503 }
    );
  }

  return NextResponse.json({ message: 'Auth endpoint (configure better-auth to activate)' });
}