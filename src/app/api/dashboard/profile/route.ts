import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });
    const dbUser = await db.user.findUnique({
      where: { id: user.id },
      select: { id: true, email: true, name: true, displayName: true, avatar: true, bio: true, role: true, locale: true, isVerified: true, createdAt: true },
    });
    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    return NextResponse.json(dbUser);
  } catch (error) {
    console.error('profile API error:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });
    const body = await req.json();
    const allowed: Record<string, unknown> = {};
    if (typeof body.name === 'string' && body.name.trim().length >= 2 && body.name.trim().length <= 50) allowed.name = body.name.trim();
    if (typeof body.displayName === 'string' && body.displayName.trim().length <= 50) allowed.displayName = body.displayName.trim();
    if (typeof body.bio === 'string' && body.bio.length <= 500) allowed.bio = body.bio.trim();
    if (typeof body.locale === 'string' && ['fa', 'en'].includes(body.locale)) allowed.locale = body.locale;

    if (Object.keys(allowed).length === 0) return NextResponse.json({ error: 'No valid fields' }, { status: 400 });

    const updated = await db.user.update({ where: { id: user.id }, data: allowed, select: { id: true, email: true, name: true, displayName: true, avatar: true, bio: true, role: true, locale: true } });
    return NextResponse.json(updated);
  } catch (error) {
    console.error('profile PUT error:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}