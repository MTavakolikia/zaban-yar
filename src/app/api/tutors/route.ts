import { NextResponse } from 'next/server';
import { guardApiRequest } from '@/lib/security/api-guard';
import { db } from '@/lib/db';

/**
 * GET /api/tutors
 * Query params: language, search, rating, priceMin, priceMax, gender,
 *                featured, native, sort, limit, offset
 *
 * Response shape (backward compatible):
 * { tutors: TutorProfile[], total: number, limit: number, offset: number }
 */
export async function GET(request: Request) {
  const guard = await guardApiRequest(request, 'public-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const { searchParams } = new URL(request.url);
    const language = (searchParams.get('language') || '').trim().slice(0, 64);
    const searchRaw = (searchParams.get('search') || '').trim().slice(0, 100);
    const search = searchRaw;
    const rating = Math.min(Math.max(parseFloat(searchParams.get('rating') || '0') || 0, 0), 5);
    const priceMin = Math.min(Math.max(parseFloat(searchParams.get('priceMin') || '0') || 0, 0), 10000);
    const priceMaxRaw = parseFloat(searchParams.get('priceMax') || '999');
    const priceMax = Number.isFinite(priceMaxRaw) ? Math.min(Math.max(priceMaxRaw, 0), 10000) : 10000;
    const gender = (searchParams.get('gender') || '').trim().slice(0, 20);
    const featured = searchParams.get('featured') === 'true';
    const native = searchParams.get('native') === 'true';
    const sort = (searchParams.get('sort') || 'recommended').trim();
    const page = Math.min(Math.max(parseInt(searchParams.get('page') || '1') || 1, 1), 1000);
    const limitParam = parseInt(searchParams.get('limit') || '12') || 12;
    const limit = Math.min(Math.max(limitParam, 1), 50);
    const offset = (page - 1) * limit;

    // Detect DB provider to handle SQLite incompatibility with mode: insensitive
    const isSqlite = process.env.DATABASE_URL?.startsWith('file:') ?? true;

    // Build where clause
    const where: Record<string, unknown> = {
      isAvailable: true,
      user: { isActive: true },
    };

    if (featured) {
      where.isFeatured = true;
    }
    if (language) {
      where.languageId = language;
    }
    if (rating > 0) {
      where.avgRating = { gte: rating };
    }
    if (priceMin > 0 || priceMax < 999) {
      where.hourlyRate = {
        ...(priceMin > 0 ? { gte: priceMin } : {}),
        ...(priceMax < 999 ? { lte: priceMax } : {}),
      };
    }
    if (gender) {
      where.gender = gender;
    }
    if (native) {
      where.nativeLanguage = { not: null };
    }
    if (search) {
      // SQLite does not support mode: insensitive, use case-insensitive by default via collation or lower
      const containsFilter = isSqlite ? { contains: search } : { contains: search, mode: 'insensitive' as const };
      where.OR = [
        { headline: containsFilter },
        { description: containsFilter },
        { user: { name: containsFilter } },
        { user: { displayName: containsFilter } },
      ];
    }

    // Build sort
    const orderBy: Array<Record<string, unknown>> = [];
    switch (sort) {
      case 'rating':
        orderBy.push({ avgRating: 'desc' });
        break;
      case 'price_low':
        orderBy.push({ hourlyRate: 'asc' });
        break;
      case 'price_high':
        orderBy.push({ hourlyRate: 'desc' });
        break;
      case 'newest':
        orderBy.push({ createdAt: 'desc' });
        break;
      case 'popular':
        orderBy.push({ totalStudents: 'desc' });
        break;
      default:
        orderBy.push({ isFeatured: 'desc' }, { avgRating: 'desc' });
    }

    const [tutors, total] = await Promise.all([
      db.tutorProfile.findMany({
        where,
        include: {
          user: {
            select: { id: true, name: true, displayName: true, avatar: true, isVerified: true },
          },
          language: {
            select: { id: true, name: true, nameEn: true, code: true, flag: true },
          },
        },
        orderBy,
        take: limit,
        skip: offset,
      }),
      db.tutorProfile.count({ where }),
    ]);

    return NextResponse.json(
      { tutors, total, limit, offset },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        },
      }
    );
  } catch (error) {
    console.error('[API /tutors] Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tutors', code: 'TUTORS_FETCH_ERROR' },
      { status: 500 }
    );
  }
}