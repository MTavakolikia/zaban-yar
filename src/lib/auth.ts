// ═══════════════════════════════════════════════════════════
// ZabanYar - Authentication Configuration
// ═══════════════════════════════════════════════════════════
//
// This module provides the authentication setup for ZabanYar.
// Currently uses a placeholder configuration that returns
// a "not configured" response. To activate Better Auth:
//
//   1. npm install better-auth
//   2. Uncomment the better-auth imports and configuration below
//   3. Run `npm run db:generate` after schema changes
//   4. Set BETTER_AUTH_SECRET in .env
//
// ───────────────────────────────────────────────────────────

// ─── Environment Validation ──────────────────────────────

function getEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
}

// ─── Auth Configuration ──────────────────────────────────

export const authConfig = {
  /** Secret key for signing tokens — must be set in production */
  secret: process.env.BETTER_AUTH_SECRET || '',

  /** Base URL of the application (for OAuth callbacks) */
  baseURL: process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000',

  /** Database URL for session storage */
  databaseURL: process.env.DATABASE_URL || '',

  /** Enable in development only */
  isDevelopment: process.env.NODE_ENV === 'development',

  /** Session configuration */
  session: {
    /** Session expiration in seconds (7 days) */
    expiresIn: 60 * 60 * 24 * 7,
    /** Update session on each request */
    updateAge: 60 * 60 * 24,
  },

  /** OAuth providers (configured via env vars) */
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  },

  /** Social login providers */
  socialProviders: {
    google: {
      enabled: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    },
  },
} as const;

// ─── Helper: Validate auth is configured ─────────────────

export function isAuthConfigured(): boolean {
  return !!(authConfig.secret && authConfig.databaseURL);
}

// ─── Helper: Get auth public endpoints ──────────────────

export const authPublicEndpoints = {
  signIn: '/api/auth/sign-in',
  signUp: '/api/auth/sign-up',
  signOut: '/api/auth/sign-out',
  session: '/api/auth/get-session',
} as const;

import { db } from '@/lib/db';

/**
 * Minimal session extraction.
 * Supports:
 *  1) __session cookie as userId (dev) or as JWT-like base64 JSON {id,email,name,role}
 *  2) Authorization: Bearer <userId>
 * In production this should validate a signed JWT/httpOnly cookie via BetterAuth/next-auth.
 */
export async function getSessionUser(request: Request): Promise<{
  id: string;
  email: string;
  name: string | null;
  role: string;
} | null> {
  try {
    // Try Authorization header first
    const authHeader = request.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      if (token) {
        const user = await resolveSessionToken(token);
        if (user) return user;
      }
    }

    // Try __session cookie via Request headers
    const cookieHeader = request.headers.get('cookie') || '';
    const match = cookieHeader.match(/__session=([^;]+)/);
    const rawCookie = match ? decodeURIComponent(match[1]) : null;
    if (rawCookie) {
      const user = await resolveSessionToken(rawCookie);
      if (user) return user;
    }
    return null;
  } catch {
    return null;
  }
}

function b64Decode(str: string): string {
  try {
    if (typeof Buffer !== 'undefined') return Buffer.from(str, 'base64').toString('utf-8');
    // fallback for edge
    return atob(str);
  } catch {
    return '';
  }
}

async function resolveSessionToken(token: string): Promise<{ id: string; email: string; name: string | null; role: string } | null> {
  // Try JSON base64
  try {
    // If token is base64 JSON
    const decoded = b64Decode(token);
    if (decoded) {
      const parsed = JSON.parse(decoded) as { id?: string; email?: string; name?: string; role?: string };
      if (parsed?.id) {
        // Verify user still exists and is active
        const dbUser = await db.user.findUnique({ where: { id: parsed.id }, select: { id: true, email: true, name: true, displayName: true, role: true, isActive: true } });
        if (dbUser && dbUser.isActive) {
          return { id: dbUser.id, email: dbUser.email, name: dbUser.name ?? dbUser.displayName ?? parsed.name ?? null, role: dbUser.role };
        }
      }
    }
  } catch { /* not base64 JSON */ }

  // Fallback: treat token as raw userId
  try {
    const dbUser = await db.user.findUnique({ where: { id: token }, select: { id: true, email: true, name: true, displayName: true, role: true, isActive: true } });
    if (dbUser && dbUser.isActive) {
      return { id: dbUser.id, email: dbUser.email, name: dbUser.name ?? dbUser.displayName ?? null, role: dbUser.role };
    }
  } catch { /* ignore */ }
  return null;
}

export async function requireAuth(request: Request): Promise<{ id: string; email: string; name: string | null; role: string }> {
  const user = await getSessionUser(request);
  if (!user) {
    throw Object.assign(new Error('Unauthorized'), { status: 401, code: 'UNAUTHORIZED' });
  }
  return user;
}

export async function requireRole(request: Request, roles: string[]): Promise<{ id: string; email: string; name: string | null; role: string }> {
  const user = await requireAuth(request);
  if (!roles.includes(user.role)) {
    // Also check RBAC assignments for admin
    if (user.role !== 'ADMIN') {
      const assignments = await db.userRoleAssignment.findMany({ where: { userId: user.id }, include: { role: { select: { name: true } } } });
      const hasRole = assignments.some(a => roles.map(r => r.toLowerCase()).includes(a.role.name.toLowerCase()));
      if (!hasRole) throw Object.assign(new Error('Forbidden'), { status: 403, code: 'FORBIDDEN' });
    }
  }
  return user;
}

export async function isAdminUser(userId: string): Promise<boolean> {
  const user = await db.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (user?.role === 'ADMIN') return true;
  const assignments = await db.userRoleAssignment.findMany({ where: { userId }, include: { role: { select: { name: true } } } });
  return assignments.some(a => ['super-admin', 'admin'].includes(a.role.name.toLowerCase()));
}

export function handleAuthError(error: unknown): Response | null {
  if (error instanceof Error && (error as unknown as { status?: number }).status === 401) {
    return new Response(JSON.stringify({ error: 'Unauthorized', code: 'UNAUTHORIZED' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  if (error instanceof Error && (error as unknown as { status?: number }).status === 403) {
    return new Response(JSON.stringify({ error: 'Forbidden', code: 'FORBIDDEN' }), { status: 403, headers: { 'Content-Type': 'application/json' } });
  }
  return null;
}

// ─── Type exports for frontend use ──────────────────────

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'STUDENT' | 'TUTOR' | 'ADMIN' | 'VISITOR';
  avatar?: string | null;
  isVerified: boolean;
}

export interface AuthSession {
  user: AuthUser;
  session: {
    id: string;
    token: string;
    expiresAt: Date;
  };
}

// Re-export getEnv for use in other modules
export { getEnv };