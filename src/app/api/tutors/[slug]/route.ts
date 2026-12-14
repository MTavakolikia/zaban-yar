import { NextResponse } from 'next/server';
import { guardApiRequest } from '@/lib/security/api-guard';
import { db } from '@/lib/db';

/**
 * GET /api/tutors/[slug]
 * Response shape (backward compatible):
 * { tutor: TutorProfile, reviews: Review[] }
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const guard = await guardApiRequest(request, 'public-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const { slug } = await params;

    if (!slug || typeof slug !== 'string') {
      return NextResponse.json(
        { error: 'Invalid tutor slug', code: 'INVALID_SLUG' },
        { status: 400 }
      );
    }

    const tutor = await db.tutorProfile.findUnique({
      where: { slug },
      include: {
        user: {
          select: {
            id: true, name: true, displayName: true,
            avatar: true, isVerified: true, createdAt: true,
          },
        },
        language: {
          select: { id: true, name: true, nameEn: true, code: true, flag: true },
        },
      },
    });

    if (!tutor || !tutor.isAvailable) {
      return NextResponse.json(
        { error: 'Tutor not found', code: 'TUTOR_NOT_FOUND' },
        { status: 404 }
      );
    }
    // Also ensure user is active
    const userActive = await db.user.findUnique({ where: { id: tutor.userId }, select: { isActive: true } });
    if (!userActive?.isActive) {
      return NextResponse.json(
        { error: 'Tutor not found', code: 'TUTOR_NOT_FOUND' },
        { status: 404 }
      );
    }

    const [reviews, reviewStats] = await Promise.all([
      db.review.findMany({
        where: { targetId: tutor.userId, isActive: true },
        include: {
          author: { select: { name: true, displayName: true, avatar: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      db.review.aggregate({
        where: { targetId: tutor.userId, isActive: true },
        _avg: { rating: true },
        _count: true,
      }),
    ]);

    return NextResponse.json({
      tutor,
      reviews,
      reviewStats: {
        averageRating: reviewStats._avg.rating ?? 0,
        totalReviews: reviewStats._count,
      },
    });
  } catch (error) {
    console.error(`[API /tutors/[slug]] Error:`, error);
    return NextResponse.json(
      { error: 'Failed to fetch tutor details', code: 'TUTOR_DETAIL_ERROR' },
      { status: 500 }
    );
  }
}