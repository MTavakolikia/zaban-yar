import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, isAdminUser } from '@/lib/auth';
import { guardApiRequest } from '@/lib/security/api-guard';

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
    const status = url.searchParams.get('status')?.trim();

    const admin = await isAdminUser(user.id);
    let where: Record<string, unknown> = {};
    if (!admin) {
      // Show lessons where user is student or tutor
      const tutorProfile = await db.tutorProfile.findUnique({ where: { userId: user.id }, select: { id: true } });
      if (tutorProfile) {
        where = { OR: [{ studentId: user.id }, { tutorId: tutorProfile.id }] };
      } else {
        where = { studentId: user.id };
      }
    }
    if (status && ['SCHEDULED', 'COMPLETED', 'CANCELLED'].includes(status)) {
      (where as Record<string, unknown>).status = status;
    }

    const [data, total] = await Promise.all([
      db.lesson.findMany({ where, take: limit, skip, orderBy: { startTime: 'desc' }, include: { tutor: { select: { id: true, headline: true } }, student: { select: { id: true, name: true } } } }),
      db.lesson.count({ where }),
    ]);
    return NextResponse.json({ data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('bookings API error:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const guard = await guardApiRequest(req, 'booking-write', { allowedMethods: ['POST'] });
  if (!guard.ok) return guard.response;

  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const tutorId = typeof body.tutorId === 'string' ? body.tutorId.trim() : '';
    const startTimeRaw = body.startTime as string | undefined;
    const durationRaw = Number(body.duration ?? 60);
    const duration = Math.min(Math.max(Math.floor(durationRaw), 15), 180);

    if (!tutorId) return NextResponse.json({ error: 'tutorId required' }, { status: 400 });
    if (!startTimeRaw) return NextResponse.json({ error: 'startTime required' }, { status: 400 });
    const startTime = new Date(startTimeRaw);
    if (isNaN(startTime.getTime())) return NextResponse.json({ error: 'Invalid startTime' }, { status: 400 });
    if (startTime.getTime() < Date.now() + 60 * 60 * 1000) return NextResponse.json({ error: 'Lesson must be at least 1 hour in future' }, { status: 400 });

    const tutor = await db.tutorProfile.findUnique({ where: { id: tutorId }, select: { id: true, isAvailable: true, hourlyRate: true, currency: true, userId: true } });
    if (!tutor || !tutor.isAvailable) return NextResponse.json({ error: 'Tutor not available' }, { status: 404 });
    if (tutor.userId === user.id) return NextResponse.json({ error: 'Cannot book with yourself' }, { status: 400 });

    const endTime = new Date(startTime.getTime() + duration * 60 * 1000);

    // Double-booking check
    const overlapping = await db.lesson.findFirst({
      where: {
        tutorId,
        status: 'SCHEDULED',
        OR: [
          { startTime: { lte: startTime }, endTime: { gte: startTime } },
          { startTime: { lte: endTime }, endTime: { gte: endTime } },
          { startTime: { gte: startTime }, endTime: { lte: endTime } },
        ],
      },
      select: { id: true },
    });
    if (overlapping) return NextResponse.json({ error: 'Tutor is not available at this time (conflict)' }, { status: 409 });

    // Calculate price from hourlyRate
    const price = Number(((tutor.hourlyRate * duration) / 60).toFixed(2));

    // Coupon handling if provided
    let finalPrice = price;
    let couponCode: string | null = null;
    if (body.couponCode && typeof body.couponCode === 'string') {
      const code = body.couponCode.trim().toUpperCase();
      const coupon = await db.coupon.findUnique({ where: { code } });
      if (coupon && coupon.isActive) {
        const now = new Date();
        const validFromOk = !coupon.validFrom || coupon.validFrom <= now;
        const validUntilOk = !coupon.validUntil || coupon.validUntil >= now;
        const usesOk = coupon.maxUses == null || coupon.usedCount < coupon.maxUses;
        const minOk = coupon.minAmount == null || price >= coupon.minAmount;
        if (validFromOk && validUntilOk && usesOk && minOk) {
          if (coupon.type === 'PERCENT') finalPrice = Number((price * (1 - coupon.value / 100)).toFixed(2));
          else if (coupon.type === 'FIXED') finalPrice = Math.max(0, Number((price - coupon.value).toFixed(2)));
          couponCode = code;
        }
      }
    }

    const lesson = await db.$transaction(async (tx) => {
      const l = await tx.lesson.create({
        data: {
          tutorId,
          studentId: user.id,
          startTime,
          endTime,
          duration,
          price: finalPrice,
          currency: tutor.currency || 'USD',
          status: 'SCHEDULED',
        },
      });
      if (couponCode) {
        await tx.coupon.update({ where: { code: couponCode }, data: { usedCount: { increment: 1 } } });
        await tx.transaction.create({
          data: {
            userId: user.id,
            type: 'coupon_applied',
            amount: price - finalPrice,
            currency: tutor.currency || 'USD',
            status: 'COMPLETED',
            description: `Coupon ${couponCode} applied to lesson ${l.id}`,
          },
        });
      }
      // Create payment transaction pending
      await tx.transaction.create({
        data: {
          userId: user.id,
          type: 'lesson_payment',
          amount: finalPrice,
          currency: tutor.currency || 'USD',
          status: 'PENDING',
          description: `Lesson booking with tutor ${tutorId}`,
          metadata: JSON.stringify({ lessonId: l.id, tutorId }),
        },
      });
      return l;
    });

    return NextResponse.json(lesson, { status: 201 });
  } catch (error) {
    console.error('bookings POST error:', error);
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}