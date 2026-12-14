import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { guardApiRequest, securityErrorResponse } from '@/lib/security/api-guard';
import { readJson } from '@/lib/security/validation';
import { sanitizePlainText } from '@/lib/security/sanitization';
import { audit } from '@/lib/security/logging/audit-logger';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const createReviewSchema = z
  .object({
    targetId: z.string().trim().min(1).max(128).optional(),
    tutorId: z.string().trim().min(1).max(128).optional(),
    rating: z.coerce.number().min(1).max(5),
    title: z.string().trim().max(100).optional(),
    content: z.string().trim().min(10).max(1000),
  })
  .refine((value) => Boolean(value.targetId || value.tutorId), {
    message: 'targetId or tutorId is required',
  });

/**
 * GET /api/reviews?limit=6&featured=true&tutorId=xxx
 */
export async function GET(request: NextRequest) {
  const guard = await guardApiRequest(request, 'public-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '6', 10) || 6, 1), 50);
    const featured = searchParams.get('featured') === 'true';
    const tutorId = searchParams.get('tutorId');

    const where: Record<string, unknown> = { isActive: true };
    if (featured) where.isFeatured = true;

    if (tutorId) {
      const tutorProfile = await db.tutorProfile.findUnique({
        where: { id: tutorId },
        select: { userId: true },
      });
      if (tutorProfile) {
        where.targetId = tutorProfile.userId;
      } else {
        const userWithProfile = await db.user.findUnique({
          where: { id: tutorId },
          select: { id: true, tutorProfile: { select: { id: true } } },
        });
        if (!userWithProfile?.tutorProfile) {
          return NextResponse.json({ reviews: [], stats: { averageRating: 0, totalReviews: 0 } });
        }
        where.targetId = userWithProfile.id;
      }
    }

    const [reviews, avgStats] = await Promise.all([
      db.review.findMany({
        where,
        include: {
          author: { select: { id: true, name: true, displayName: true, avatar: true } },
          target: {
            select: {
              id: true,
              name: true,
              displayName: true,
              tutorProfile: { select: { headline: true, languageId: true, slug: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
      db.review.aggregate({ where, _avg: { rating: true }, _count: true }),
    ]);

    return NextResponse.json(
      {
        reviews,
        stats: { averageRating: avgStats._avg.rating || 0, totalReviews: avgStats._count },
      },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' } }
    );
  } catch (error) {
    return securityErrorResponse(error, guard.requestId);
  }
}

export async function POST(req: NextRequest) {
  const guard = await guardApiRequest(req, 'review-write', { allowedMethods: ['POST'] });
  if (!guard.ok) return guard.response;

  try {
    const user = await requireAuth(req);
    const body = await readJson(req, createReviewSchema, { maxBytes: 16 * 1024 });

    let resolvedTargetId = body.targetId ?? '';
    if (body.tutorId) {
      const profile = await db.tutorProfile.findUnique({
        where: { id: body.tutorId },
        select: { userId: true },
      });
      if (!profile) return NextResponse.json({ error: 'Tutor not found' }, { status: 404 });
      resolvedTargetId = profile.userId;
    }
    if (!resolvedTargetId) {
      return NextResponse.json({ error: 'targetId or tutorId required' }, { status: 400 });
    }
    if (resolvedTargetId === user.id) {
      return NextResponse.json({ error: 'Cannot review yourself' }, { status: 400 });
    }

    const recent = await db.review.findFirst({
      where: {
        authorId: user.id,
        targetId: resolvedTargetId,
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
      select: { id: true },
    });
    if (recent) {
      return NextResponse.json(
        { error: 'You have already reviewed this tutor recently' },
        { status: 409 }
      );
    }

    const review = await db.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          authorId: user.id,
          targetId: resolvedTargetId,
          rating: body.rating,
          title: body.title ? sanitizePlainText(body.title, 100) : null,
          content: sanitizePlainText(body.content, 1000),
          isActive: true,
        },
      });
      const agg = await tx.review.aggregate({
        where: { targetId: resolvedTargetId, isActive: true },
        _avg: { rating: true },
        _count: true,
      });
      const tutorProfile = await tx.tutorProfile.findFirst({
        where: { userId: resolvedTargetId },
        select: { id: true },
      });
      if (tutorProfile) {
        await tx.tutorProfile.update({
          where: { id: tutorProfile.id },
          data: { avgRating: agg._avg.rating ?? 0, reviewCount: agg._count },
        });
      }
      return created;
    });

    audit({
      userId: user.id,
      action: 'review.created',
      resource: 'review',
      resourceId: review.id,
      request: req,
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    return securityErrorResponse(error, guard.requestId);
  }
}
