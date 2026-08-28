import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });

    // Use Prisma counts instead of raw SQL to remain DB-agnostic and avoid reserved keyword issues
    const [totalUsers, activeTutors, activeLessons, publishedPosts] = await Promise.all([
      db.user.count(),
      db.tutorProfile.count({ where: { isAvailable: true } }),
      db.lesson.count({ where: { status: 'SCHEDULED' } }),
      db.blogPost.count({ where: { status: 'PUBLISHED' } }),
    ]);

    // Convert to numbers (Prisma returns number, not bigint)
    const data = {
      totalUsers: Number(totalUsers),
      activeTutors: Number(activeTutors),
      activeLessons: Number(activeLessons),
      publishedPosts: Number(publishedPosts),
    };
    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'private, max-age=30' },
    });
  } catch (error) {
    console.error('stats API error:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}