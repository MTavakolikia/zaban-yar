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
    let where: Record<string, unknown> = { status: 'SCHEDULED' };
    if (!admin) {
      const tutorProfile = await db.tutorProfile.findUnique({ where: { userId: user.id }, select: { id: true } });
      if (tutorProfile) {
        where = { status: 'SCHEDULED', OR: [{ studentId: user.id }, { tutorId: tutorProfile.id }] };
      } else {
        where = { status: 'SCHEDULED', studentId: user.id };
      }
    }
    const data = await db.lesson.findMany({ where, orderBy: { startTime: 'asc' }, include: { tutor: { select: { id: true, headline: true } }, student: { select: { id: true, name: true } } }, take: 30 });
    return NextResponse.json(data);
  } catch (error) {
    console.error('calendar API error:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}