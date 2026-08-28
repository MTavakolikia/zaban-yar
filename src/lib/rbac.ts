import { db } from '@/lib/db';

export async function getUserPermissions(userId: string): Promise<string[]> {
  const assignments = await db.userRoleAssignment.findMany({
    where: { userId },
    include: { role: { select: { permissions: true } } },
  });

  const permissions: string[] = [];
  for (const assignment of assignments) {
    try {
      const perms = JSON.parse(assignment.role.permissions as string) as string[];
      permissions.push(...perms);
    } catch { /* skip malformed */ }
  }
  return [...new Set(permissions)];
}

export async function checkPermission(userId: string, permission: string): Promise<boolean> {
  const perms = await getUserPermissions(userId);
  return perms.includes(permission);
}