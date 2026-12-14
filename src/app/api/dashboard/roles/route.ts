import { db } from '@/lib/db';
import { guardApiRequest } from '@/lib/security/api-guard';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, isAdminUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const guard = await guardApiRequest(req, 'dashboard-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });
    const admin = await isAdminUser(user.id);
    if (!admin) return NextResponse.json({ error: 'Forbidden', code: 'FORBIDDEN' }, { status: 403 });
    const data = await db.role.findMany({ orderBy: { createdAt: 'asc' } });
    // Sanitize permissions: ensure it's parsed JSON but don't leak raw string if malformed
    const sanitized = data.map(r => ({ ...r, permissions: (() => { try { return JSON.parse(r.permissions as string); } catch { return []; } })() }));
    return NextResponse.json(sanitized);
  } catch (error) {
    console.error('roles API error:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}