import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

/**
 * GET /api/languages
 * Response shape (backward compatible):
 * [{ id, name, nameEn, code, flag, direction, tutorCount }, ...]
 */
export async function GET() {
  try {
    const languages = await db.language.findMany({
      where: { isActive: true },
      include: {
        _count: { select: { tutors: true } },
      },
      orderBy: { sortOrder: 'asc' },
    });

    const formatted = languages.map((lang) => ({
      id: lang.id,
      name: lang.name,
      nameEn: lang.nameEn,
      code: lang.code,
      flag: lang.flag,
      direction: lang.direction,
      tutorCount: lang._count.tutors,
      learnerCount: (lang as unknown as { learnerCount?: number }).learnerCount ?? 0,
    }));

    return NextResponse.json(formatted, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
    });
  } catch (error) {
    console.error('[API /languages] Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch languages', code: 'LANGUAGES_FETCH_ERROR' },
      { status: 500 }
    );
  }
}