/**
 * Central server-side authentication + authorization.
 *
 * Source of truth for every protected operation:
 *  - verifies the signed session token
 *  - re-loads the user from the database (revocation / deactivation)
 *  - checks role and RBAC permissions
 *  - exposes ownership checks
 *
 * Middleware is an additional layer only, never the sole boundary.
 */

import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { getSessionFromRequest, verifySessionToken, type SessionPayload } from './session';
import { UnauthorizedError, ForbiddenError } from './errors/security-errors';
import type { PermissionKey } from '@/lib/permissions';

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

export interface VerifiedSession {
  user: SessionUser;
  payload: SessionPayload;
}

async function loadActiveUser(userId: string): Promise<SessionUser | null> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      displayName: true,
      role: true,
      isActive: true,
    },
  });
  if (!user || !user.isActive) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name ?? user.displayName ?? null,
    role: user.role,
  };
}

function bearerToken(request: Pick<Request, 'headers'>): string | null {
  const header = request.headers.get('authorization');
  if (!header?.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

export async function getSessionUser(request: Request): Promise<SessionUser | null> {
  try {
    const cookiePayload = await getSessionFromRequest(request);
    const payload = cookiePayload ?? (await verifySessionToken(bearerToken(request)));
    if (!payload) return null;
    return await loadActiveUser(payload.sub);
  } catch {
    return null;
  }
}

export async function getVerifiedSession(request: Request): Promise<VerifiedSession | null> {
  try {
    const payload = await getSessionFromRequest(request);
    if (!payload) return null;
    const user = await loadActiveUser(payload.sub);
    if (!user) return null;
    return { user, payload };
  } catch {
    return null;
  }
}

export async function requireAuth(request: Request): Promise<SessionUser> {
  const user = await getSessionUser(request);
  if (!user) throw new UnauthorizedError();
  return user;
}

export async function isAdminUser(userId: string): Promise<boolean> {
  const user = await db.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (user?.role === 'ADMIN') return true;
  const assignments = await db.userRoleAssignment.findMany({
    where: { userId },
    include: { role: { select: { name: true } } },
  });
  return assignments.some((assignment) =>
    ['super-admin', 'admin'].includes(assignment.role.name.toLowerCase())
  );
}

export async function requireAdmin(request: Request): Promise<SessionUser> {
  const user = await requireAuth(request);
  if (!(await isAdminUser(user.id))) throw new ForbiddenError('Administrator access required');
  return user;
}

export async function requireRole(request: Request, roles: string[]): Promise<SessionUser> {
  const user = await requireAuth(request);
  const normalised = roles.map((role) => role.toLowerCase());
  if (normalised.includes(user.role.toLowerCase())) return user;

  const assignments = await db.userRoleAssignment.findMany({
    where: { userId: user.id },
    include: { role: { select: { name: true } } },
  });
  const hasRole = assignments.some((assignment) =>
    normalised.includes(assignment.role.name.toLowerCase())
  );
  if (!hasRole) throw new ForbiddenError();
  return user;
}

export async function getUserPermissions(userId: string): Promise<string[]> {
  const assignments = await db.userRoleAssignment.findMany({
    where: { userId },
    include: { role: { select: { permissions: true } } },
  });
  const permissions = new Set<string>();
  for (const assignment of assignments) {
    try {
      const parsed = JSON.parse(assignment.role.permissions) as unknown;
      if (Array.isArray(parsed)) {
        for (const permission of parsed) {
          if (typeof permission === 'string') permissions.add(permission);
        }
      }
    } catch {
      // Ignore malformed permission blobs.
    }
  }
  return [...permissions];
}

export async function hasPermission(userId: string, permission: PermissionKey | string): Promise<boolean> {
  if (await isAdminUser(userId)) return true;
  const permissions = await getUserPermissions(userId);
  return permissions.includes(permission);
}

export async function requirePermission(
  request: Request,
  permission: PermissionKey | string
): Promise<SessionUser> {
  const user = await requireAuth(request);
  if (!(await hasPermission(user.id, permission))) {
    throw new ForbiddenError(`Missing permission: ${permission}`);
  }
  return user;
}

/** Ownership / IDOR guard. */
export function assertOwnershipOrAdmin(
  user: SessionUser,
  resourceOwnerId: string | null | undefined,
  isAdmin: boolean
): void {
  if (isAdmin) return;
  if (!resourceOwnerId || resourceOwnerId !== user.id) {
    throw new ForbiddenError();
  }
}

/**
 * Server-component variant. Reads the session cookie through next/headers.
 * Useful for layouts that must not rely on middleware alone.
 */
export async function getSessionUserFromCookies(): Promise<SessionUser | null> {
  try {
    const store = await cookies();
    const token = store.get('__session')?.value ?? null;
    const payload = await verifySessionToken(token);
    if (!payload) return null;
    return await loadActiveUser(payload.sub);
  } catch {
    return null;
  }
}

export function shouldRotateSession(payload: SessionPayload): boolean {
  const now = Math.floor(Date.now() / 1000);
  return payload.exp - now < 60 * 60 * 24;
}
