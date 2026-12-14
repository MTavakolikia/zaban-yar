import { db } from '@/lib/db';
import { guardApiRequest } from '@/lib/security/api-guard';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const guard = await guardApiRequest(request, 'public-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const categories = await db.blogCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { posts: true } } },
    });
    // Return a clean DTO — never expose raw Prisma Date objects
    const dto = categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description ?? null,
      coverImage: c.coverImage ?? null,
      sortOrder: c.sortOrder,
      postCount: c._count.posts,
    }));
    return NextResponse.json(dto);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}
