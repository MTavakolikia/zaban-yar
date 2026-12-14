import { db } from '@/lib/db';
import { guardApiRequest } from '@/lib/security/api-guard';
import { NextRequest, NextResponse } from 'next/server';

interface PostDTO {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  category: { id: string; name: string; slug: string } | null;
  categoryName: string;
  categorySlug: string;
  tags: { name: string; slug: string }[];
  author: { id: string; name: string | null; displayName: string | null; avatar: string | null } | null;
  authorName: string;
  publishedAt: string | null;
  readingTime: number;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

function toPostDTO(raw: Record<string, unknown>): PostDTO {
  const author = raw.author as PostDTO['author'] | undefined;
  const category = raw.category as PostDTO['category'] | undefined;
  const tags = (raw.tags as { tag: { name: string; slug: string } }[] | undefined) ?? [];

  return {
    id: String(raw.id),
    title: String(raw.title),
    slug: String(raw.slug),
    excerpt: raw.excerpt ? String(raw.excerpt) : null,
    coverImage: raw.coverImage ? String(raw.coverImage) : null,
    category: category ?? null,
    categoryName: category?.name ?? '',
    categorySlug: category?.slug ?? '',
    tags: tags.map((t) => ({ name: t.tag.name, slug: t.tag.slug })),
    author: author ?? null,
    authorName: author?.displayName ?? author?.name ?? '',
    publishedAt: raw.publishedAt ? new Date(String(raw.publishedAt)).toISOString() : null,
    readingTime: Number(raw.readingTime) || 5,
    viewCount: Number(raw.viewCount) || 0,
    likeCount: Number(raw.likeCount) || 0,
    commentCount: Number(raw.commentCount) || 0,
    status: String(raw.status),
    createdAt: new Date(String(raw.createdAt)).toISOString(),
    updatedAt: new Date(String(raw.updatedAt)).toISOString(),
  };
}

export async function GET(req: NextRequest) {
  const guard = await guardApiRequest(req, 'public-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const url = new URL(req.url);
    const searchRaw = (url.searchParams.get('search') || '').trim().slice(0, 100);
    const search = searchRaw;
    const category = (url.searchParams.get('category') || '').trim().slice(0, 64);
    const tag = (url.searchParams.get('tag') || '').trim().slice(0, 64);
    const page = Math.min(Math.max(parseInt(url.searchParams.get('page') || '1') || 1, 1), 1000);
    const limitRaw = parseInt(url.searchParams.get('limit') || '12') || 12;
    const limit = Math.min(Math.max(limitRaw, 1), 50);
    const sort = url.searchParams.get('sort') || 'latest';

    const where: Record<string, unknown> = { status: 'PUBLISHED' };
    if (search) {
      // Search across title, excerpt and content for better UX
      where.OR = [
        { title: { contains: search } },
        { excerpt: { contains: search } },
        { content: { contains: search } },
      ];
    }

    // Resolve category slug to ID for filtering
    if (category) {
      const cat = await db.blogCategory.findUnique({ where: { slug: category }, select: { id: true } });
      if (cat) where.categoryId = cat.id;
      else return NextResponse.json({ posts: [], pagination: { page, limit, total: 0, pages: 0 } });
    }

    // Tag filter via DB relation (fixes pagination bug where JS filtering broke total)
    if (tag) {
      (where as Record<string, unknown>).tags = { some: { tag: { slug: tag } } };
    }

    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      db.blogPost.findMany({
        where,
        skip,
        take: limit,
        orderBy: sort === 'popular' ? { viewCount: 'desc' } : { publishedAt: 'desc' },
        include: {
          author: { select: { id: true, name: true, displayName: true, avatar: true } },
          category: { select: { id: true, name: true, slug: true } },
          tags: { include: { tag: { select: { name: true, slug: true } } } },
        },
      }),
      db.blogPost.count({ where }),
    ]);

    return NextResponse.json({
      posts: posts.map(toPostDTO),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    }, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    });
  } catch (error) {
    console.error('Blog GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}