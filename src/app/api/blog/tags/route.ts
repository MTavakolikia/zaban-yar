import { db } from '@/lib/db';
import { guardApiRequest } from '@/lib/security/api-guard';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const guard = await guardApiRequest(request, 'public-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const tags = await db.blogTag.findMany({
      include: { _count: { select: { posts: true } } },
      orderBy: { name: 'asc' },
    });
    // Return a clean DTO — never expose raw Prisma Date objects
    const dto = tags.map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
      description: t.description ?? null,
      postCount: t._count.posts,
    }));
    return NextResponse.json(dto);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch tags' }, { status: 500 });
  }
}
