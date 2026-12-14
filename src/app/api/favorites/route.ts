import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { guardApiRequest } from '@/lib/security/api-guard';

export async function GET(req: NextRequest) {
  const guard = await guardApiRequest(req, 'dashboard-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });
    const favs = await db.favorite.findMany({
      where: { userId: user.id },
      include: {
        // Tutor info via tutorId string? Favorite stores tutorId as string reference to TutorProfile.id
      },
      orderBy: { createdAt: 'desc' },
    });
    // Enrich with tutor profile data
    const tutorIds = favs.map(f => f.tutorId);
    const tutors = tutorIds.length
      ? await db.tutorProfile.findMany({
          where: { id: { in: tutorIds } },
          include: { user: { select: { name: true, displayName: true, avatar: true } }, language: true },
        })
      : [];
    const tutorMap = new Map(tutors.map(t => [t.id, t]));
    const enriched = favs.map(f => ({ ...f, tutor: tutorMap.get(f.tutorId) ?? null }));
    return NextResponse.json({ favorites: enriched });
  } catch (error) {
    console.error('favorites GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch favorites' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const guard = await guardApiRequest(req, 'user-write', { allowedMethods: ['POST'] });
  if (!guard.ok) return guard.response;

  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const tutorId = typeof body.tutorId === 'string' ? body.tutorId.trim() : '';
    if (!tutorId) return NextResponse.json({ error: 'tutorId required' }, { status: 400 });

    const tutor = await db.tutorProfile.findUnique({ where: { id: tutorId }, select: { id: true } });
    if (!tutor) return NextResponse.json({ error: 'Tutor not found' }, { status: 404 });

    const existing = await db.favorite.findUnique({ where: { userId_tutorId: { userId: user.id, tutorId } } });
    if (existing) {
      await db.favorite.delete({ where: { id: existing.id } });
      return NextResponse.json({ favorited: false });
    }
    await db.favorite.create({ data: { userId: user.id, tutorId } });
    return NextResponse.json({ favorited: true }, { status: 201 });
  } catch (error) {
    console.error('favorites POST error:', error);
    return NextResponse.json({ error: 'Failed to toggle favorite' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const guard = await guardApiRequest(req, 'user-write', { allowedMethods: ['DELETE'] });
  if (!guard.ok) return guard.response;

  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });
    const { searchParams } = new URL(req.url);
    const tutorId = searchParams.get('tutorId');
    if (!tutorId) return NextResponse.json({ error: 'tutorId required' }, { status: 400 });
    await db.favorite.deleteMany({ where: { userId: user.id, tutorId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('favorites DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete favorite' }, { status: 500 });
  }
}
