import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// ──────────────────────────────────────────────────────────
// Route → Permission Mapping
// ──────────────────────────────────────────────────────────

const ROUTE_PERMISSIONS: Record<string, string> = {
  '/dashboard/students': 'students.view',
  '/dashboard/tutors': 'tutors.view',
  '/dashboard/organizations': 'organizations.view',
  '/dashboard/blog': 'blog.view',
  '/dashboard/articles': 'blog.view',
  '/dashboard/categories': 'categories.view',
  '/dashboard/media': 'media.view',
  '/dashboard/comments': 'comments.view',
  '/dashboard/pages': 'pages.view',
  '/dashboard/navigation': 'navigation.view',
  '/dashboard/theme': 'theme.view',
  '/dashboard/seo': 'seo.view',
  '/dashboard/reports': 'reports.view',
  '/dashboard/coupons': 'coupons.view',
  '/dashboard/users': 'users.view',
  '/dashboard/roles': 'roles.view',
  '/dashboard/permissions': 'permissions.view',
  '/dashboard/system': 'system.view',
  '/dashboard/logs': 'logs.view',
  '/dashboard/backups': 'backups.view',
  '/dashboard/integrations': 'integrations.view',
  '/dashboard/email': 'email.view',
  '/dashboard/ai': 'ai.view',
};

// Routes any authenticated user can access
const PUBLIC_DASHBOARD_ROUTES = [
  '/dashboard',
  '/dashboard/dashboard',
  '/dashboard/profile',
  '/dashboard/profile/edit',
  '/dashboard/settings',
  '/dashboard/security',
  '/dashboard/notifications',
  '/dashboard/calendar',
  '/dashboard/messages',
  '/dashboard/lessons',
  '/dashboard/bookings',
  '/dashboard/payments',
  '/dashboard/invoices',
  '/dashboard/wallet',
  '/dashboard/referrals',
  '/dashboard/analytics',
  '/dashboard/support',
  '/dashboard/help',
];

/**
 * Lightweight permission check note:
 * DB checks are deferred to API routes to keep middleware Edge-compatible.
 * Middleware only validates cookie presence; full RBAC is enforced in API handlers via getSessionUser/isAdminUser.
 */

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only apply to dashboard routes
  if (!pathname.startsWith('/dashboard')) {
    return NextResponse.next();
  }

  // Get session from cookie
  const sessionCookie = request.cookies.get('__session')?.value;
  if (!sessionCookie) {
    // Allow dev bypass only if explicitly enabled via env
    if (process.env.NODE_ENV === 'development' && process.env.ZABANYAR_ALLOW_DEV_BYPASS === 'true') {
      console.warn('[middleware] DEV BYPASS enabled: allowing unauthenticated dashboard access');
      return NextResponse.next();
    }
    const loginUrl = new URL('/', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // In development with explicit bypass, skip checks
  if (process.env.NODE_ENV === 'development' && process.env.ZABANYAR_ALLOW_DEV_BYPASS === 'true') {
    return NextResponse.next();
  }

  // For Edge compatibility, we only validate that a session cookie exists.
  // Full RBAC (isAdmin/hasPermission) is enforced in API routes via getSessionUser/isAdminUser
  // which run in Node runtime with DB access.
  // If session cookie is present but malformed, still allow through to page; API will reject.
  if (sessionCookie && sessionCookie.trim().length < 2) {
    const loginUrl = new URL('/', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};