import { NextResponse } from 'next/server';
import { guardApiRequest } from '@/lib/security/api-guard';
import { db } from '@/lib/db';

/**
 * GET /api/stats
 * Response shape (backward compatible):
 * { totalUsers, totalTutors, totalStudents, totalReviews, avgRating, totalLessons }
 */
export async function GET(request: Request) {
  const guard = await guardApiRequest(request, 'public-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const [totalUsers, totalTutors, totalReviews, ratingAgg, totalLessons, totalLanguages] =
      await Promise.all([
        db.user.count({ where: { role: { in: ['STUDENT', 'TUTOR'] } } }),
        db.tutorProfile.count({ where: { isAvailable: true, user: { isActive: true } } }),
        db.review.count({ where: { isActive: true } }),
        db.tutorProfile.aggregate({
          where: { isAvailable: true, avgRating: { gt: 0 } },
          _avg: { avgRating: true },
        }),
        db.lesson.count({ where: { status: 'COMPLETED' } }),
        db.language.count({ where: { isActive: true } }),
      ]);

    return NextResponse.json({
      totalUsers,
      totalTutors,
      totalStudents: Math.max(0, totalUsers - totalTutors),
      totalReviews,
      avgRating: ratingAgg._avg.avgRating || 4.8,
      totalLessons,
      totalLanguages,
    }, {
      headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' },
    });
  } catch (error) {
    console.error('[API /stats] Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats', code: 'STATS_FETCH_ERROR' },
      { status: 500 }
    );
  }
}