import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

/**
 * GET /api/reviews?limit=6&featured=true&tutorId=xxx
 * Response shape (backward compatible):
 * { reviews: Review[], stats: { averageRating, totalReviews } }
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '6'), 1), 50);
    const featured = searchParams.get('featured') === 'true';
    const tutorId = searchParams.get('tutorId');

    const where: Record<string, unknown> = { isActive: true };

    if (featured) {
      where.isFeatured = true;
    }
    if (tutorId) {
      // Try both TutorProfile.id and User.id
      const tutorProfile = await db.tutorProfile.findUnique({
        where: { id: tutorId },
        select: { userId: true },
      });
      if (tutorProfile) {
        where.targetId = tutorProfile.userId;
      } else {
        // Fallback: check if tutorId is actually a User id that has a tutorProfile
        const userWithProfile = await db.user.findUnique({ where: { id: tutorId }, select: { id: true, tutorProfile: { select: { id: true } } } });
        if (userWithProfile?.tutorProfile) {
          where.targetId = userWithProfile.id;
        } else {
          // No tutor found, return empty
          return NextResponse.json({ reviews: [], stats: { averageRating: 0, totalReviews: 0 } });
        }
      }
    }

    const [reviews, avgStats] = await Promise.all([
      db.review.findMany({
        where,
        include: {
          author: {
            select: { id: true, name: true, displayName: true, avatar: true },
          },
          target: {
            select: {
              id: true,
              name: true,
              displayName: true,
              tutorProfile: {
                select: { headline: true, languageId: true, slug: true },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
      db.review.aggregate({
        where,
        _avg: { rating: true },
        _count: true,
      }),
    ]);

    return NextResponse.json({
      reviews,
      stats: {
        averageRating: avgStats._avg.rating || 0,
        totalReviews: avgStats._count,
      },
    }, {
      headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' },
    });
  } catch (error) {
    console.error('[API /reviews] Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews', code: 'REVIEWS_FETCH_ERROR' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const targetId = typeof body.targetId === 'string' ? body.targetId.trim() : '';
    const rating = Number(body.rating);
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 100) : null;
    const content = typeof body.content === 'string' ? body.content.trim().slice(0, 1000) : null;
    const tutorProfileId = typeof body.tutorId === 'string' ? body.tutorId.trim() : null;

    let resolvedTargetId = targetId;
    if (tutorProfileId) {
      const profile = await db.tutorProfile.findUnique({ where: { id: tutorProfileId }, select: { userId: true } });
      if (!profile) return NextResponse.json({ error: 'Tutor not found' }, { status: 404 });
      resolvedTargetId = profile.userId;
    }
    if (!resolvedTargetId) return NextResponse.json({ error: 'targetId or tutorId required' }, { status: 400 });
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) return NextResponse.json({ error: 'Rating must be 1-5' }, { status: 400 });
    if (resolvedTargetId === user.id) return NextResponse.json({ error: 'Cannot review yourself' }, { status: 400 });
    if (!content || content.length < 10) return NextResponse.json({ error: 'Content must be at least 10 chars' }, { status: 400 });

    // Prevent duplicate review from same author to same target within 24h
    const recent = await db.review.findFirst({ where: { authorId: user.id, targetId: resolvedTargetId, createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } });
    if (recent) return NextResponse.json({ error: 'You have already reviewed this tutor recently' }, { status: 409 });

    const review = await db.$transaction(async (tx) => {
      const r = await tx.review.create({
        data: {
          authorId: user.id,
          targetId: resolvedTargetId,
          rating,
          title,
          content,
          isActive: true,
        },
      });
      // Recalc avgRating for tutor
      const agg = await tx.review.aggregate({ where: { targetId: resolvedTargetId, isActive: true }, _avg: { rating: true }, _count: true });
      const tutorProfile = await tx.tutorProfile.findFirst({ where: { userId: resolvedTargetId }, select: { id: true } });
      if (tutorProfile) {
        await tx.tutorProfile.update({
          where: { id: tutorProfile.id },
          data: { avgRating: agg._avg.rating ?? 0, reviewCount: agg._count },
        });
      }
      return r;
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error('reviews POST error:', error);
    return NextResponse.json({ error: 'Failed to create review' }, { status: 500 });
  }
}