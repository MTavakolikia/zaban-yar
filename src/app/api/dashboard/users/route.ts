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

    const url = new URL(req.url);
    const page = Math.min(Math.max(parseInt(url.searchParams.get('page') || '1') || 1, 1), 1000);
    const limitRaw = parseInt(url.searchParams.get('limit') || '20') || 20;
    const limit = Math.min(Math.max(limitRaw, 1), 50);
    const skip = (page - 1) * limit;
    const search = (url.searchParams.get('search') || '').trim().slice(0, 100);
    const role = url.searchParams.get('role')?.trim();

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { email: { contains: search } },
        { name: { contains: search } },
        { displayName: { contains: search } },
      ];
    }
    if (role && ['STUDENT', 'TUTOR', 'ADMIN', 'VISITOR'].includes(role)) {
      where.role = role;
    }

    const [data, total] = await Promise.all([
      db.user.findMany({
        where,
        take: limit,
        skip,
        orderBy: { createdAt: 'desc' },
        select: { id: true, email: true, name: true, displayName: true, role: true, isActive: true, isVerified: true, createdAt: true },
      }),
      db.user.count({ where }),
    ]);
    return NextResponse.json({ data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('users API error:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}