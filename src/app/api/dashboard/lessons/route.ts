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
    const url = new URL(req.url);
    const page = Math.min(Math.max(parseInt(url.searchParams.get('page') || '1') || 1, 1), 1000);
    const limitRaw = parseInt(url.searchParams.get('limit') || '20') || 20;
    const limit = Math.min(Math.max(limitRaw, 1), 50);
    const skip = (page - 1) * limit;

    const admin = await isAdminUser(user.id);
    let where: Record<string, unknown> = {};
    if (!admin) {
      const tutorProfile = await db.tutorProfile.findUnique({ where: { userId: user.id }, select: { id: true } });
      if (tutorProfile) {
        where = { OR: [{ studentId: user.id }, { tutorId: tutorProfile.id }] };
      } else {
        where = { studentId: user.id };
      }
    }

    const [data, total] = await Promise.all([
      db.lesson.findMany({ where, take: limit, skip, orderBy: { startTime: 'desc' }, include: { tutor: { select: { id: true, headline: true } }, student: { select: { id: true, name: true } } } }),
      db.lesson.count({ where }),
    ]);
    return NextResponse.json({ data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('lessons API error:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}