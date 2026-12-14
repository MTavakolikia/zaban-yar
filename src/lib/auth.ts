// ═══════════════════════════════════════════════════════════
// ZabanYar - Authentication (compatibility facade)
// ═══════════════════════════════════════════════════════════
//
// The implementation lives in `src/lib/security/`:
//   - session.ts       signed, HttpOnly session tokens (HMAC-SHA256)
//   - authorization.ts DB-backed authentication/authorization helpers
//   - password.ts      scrypt password hashing + verification
//
// This module only re-exports the secure primitives so existing imports keep
// working. The previous implementation accepted unsigned base64 payloads and
// raw user IDs, which allowed trivial account impersonation; that behaviour has
// been removed.

import { SESSION, APP_URL, IS_PRODUCTION } from '@/lib/security/config';
import { SecurityError } from '@/lib/security/errors/security-errors';
import {
  getSessionUser,
  requireAuth,
  requireRole,
  requireAdmin,
  requirePermission,
  isAdminUser,
  hasPermission,
  getVerifiedSession,
} from '@/lib/security/authorization';

export {
  getSessionUser,
  requireAuth,
  requireRole,
  requireAdmin,
  requirePermission,
  isAdminUser,
  hasPermission,
  getVerifiedSession,
};

export type { SessionUser } from '@/lib/security/authorization';

// ─── Environment helper (kept for backwards compatibility) ─

export function getEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
}

// ─── Auth configuration (read-only view) ──────────────────

export const authConfig = {
  /** Secret used to sign session tokens. Minimum 32 characters in production. */
  secret: process.env.SESSION_SECRET || process.env.BETTER_AUTH_SECRET || '',
  baseURL: APP_URL,
  databaseURL: process.env.DATABASE_URL || '',
  isDevelopment: !IS_PRODUCTION,
  session: {
    expiresIn: SESSION.ttlSeconds,
    updateAge: SESSION.rotateAfterSeconds,
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  },
  socialProviders: {
    google: {
      enabled: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    },
  },
} as const;

export function isAuthConfigured(): boolean {
  const secret = authConfig.secret;
  return secret.length >= 32 && !secret.includes('change-me') && !!authConfig.databaseURL;
}

// ─── Public auth endpoints ────────────────────────────────

export const authPublicEndpoints = {
  login: '/api/auth/login',
  register: '/api/auth/register',
  logout: '/api/auth/logout',
  session: '/api/auth/session',
} as const;

// ─── Error helper ─────────────────────────────────────────

export function handleAuthError(error: unknown): Response | null {
  if (error instanceof SecurityError) {
    return new Response(
      JSON.stringify({ error: error.message, code: error.code }),
      {
        status: error.status,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      }
    );
  }
  return null;
}

// ─── Type exports for frontend use ────────────────────────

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
    expiresAt: Date;
  };
}
