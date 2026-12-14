import { NextResponse } from 'next/server';
import { guardApiRequest } from '@/lib/security/api-guard';
import { db } from '@/lib/db';

/**
 * GET /api/categories
 * Response shape (backward compatible):
 * Category[]
 */
export async function GET(request: Request) {
  const guard = await guardApiRequest(request, 'public-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const categories = await db.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: { children: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } } },
    });

    // Return both flat and tree? Keep backward compat: return roots, but include children
    return NextResponse.json(categories, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
    });
  } catch (error) {
    console.error('[API /categories] Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories', code: 'CATEGORIES_FETCH_ERROR' },
      { status: 500 }
    );
  }
}