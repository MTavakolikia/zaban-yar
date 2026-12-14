import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { guardApiRequest, securityErrorResponse } from '@/lib/security/api-guard';
import { sanitizeRichHtml } from '@/lib/security/sanitize-html';
import { sanitizePlainText } from '@/lib/security/sanitization';

function toArticleDTO(raw: Record<string, unknown>) {
  const author = raw.author as { id: string; name: string | null; displayName: string | null; avatar: string | null } | undefined;
  const category = raw.category as { id: string; name: string; slug: string } | undefined;
  const tags = (raw.tags as { tag: { name: string; slug: string } }[] | undefined) ?? [];

  return {
    id: String(raw.id),
    title: sanitizePlainText(raw.title, 300),
    slug: String(raw.slug),
    excerpt: raw.excerpt ? sanitizePlainText(raw.excerpt, 600) : null,
    // Rich content is sanitised at the trust boundary before it reaches any
    // dangerouslySetInnerHTML sink on the public site.
    content: sanitizeRichHtml(raw.content),
    coverImage: raw.coverImage ? String(raw.coverImage) : null,
    category: category ?? null,
    categoryName: category?.name ?? '',
    categorySlug: category?.slug ?? '',
    tags: tags.map((t) => ({ name: t.tag.name, slug: t.tag.slug })),
    author: author ?? null,
    authorName: author?.displayName ?? author?.name ?? '',
    authorAvatar: author?.avatar ?? null,
    publishedAt: raw.publishedAt ? new Date(String(raw.publishedAt)).toISOString() : null,
    readingTime: Number(raw.readingTime) || 5,
    viewCount: Number(raw.viewCount) || 0,
    likeCount: Number(raw.likeCount) || 0,
    commentCount: Number(raw.commentCount) || 0,
    status: String(raw.status),
    isFeatured: Boolean(raw.isFeatured),
    isTrending: Boolean(raw.isTrending),
    metaTitle: raw.metaTitle ? String(raw.metaTitle) : null,
    metaDescription: raw.metaDescription ? String(raw.metaDescription) : null,
    ogImage: raw.ogImage ? String(raw.ogImage) : null,
    createdAt: new Date(String(raw.createdAt)).toISOString(),
    updatedAt: new Date(String(raw.updatedAt)).toISOString(),
  };
}

function toRelatedDTO(raw: Record<string, unknown>) {
  return {
    id: String(raw.id),
    title: String(raw.title),
    slug: String(raw.slug),
    excerpt: raw.excerpt ? String(raw.excerpt) : null,
    coverImage: raw.coverImage ? String(raw.coverImage) : null,
    readingTime: Number(raw.readingTime) || 5,
    publishedAt: raw.publishedAt ? new Date(String(raw.publishedAt)).toISOString() : null,
  };
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const guard = await guardApiRequest(req, 'public-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const { slug } = await params;
    const post = await db.blogPost.findUnique({
      where: { slug },
      include: {
        author: { select: { id: true, name: true, displayName: true, avatar: true } },
        category: { select: { id: true, name: true, slug: true } },
        tags: { include: { tag: { select: { name: true, slug: true } } } },
      },
    });

    if (!post || post.status !== 'PUBLISHED') {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    // Increment view count with simple IP-based throttling via header check (prevent rapid inflates)
    // Use atomic increment; if behind proxy, x-forwarded-for may contain IP
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
    const viewerHeader = req.headers.get('x-viewer-id') || ip;
    // For now always increment but use atomic operation; add header for future rate-limit store
    // Could integrate with Redis throttle, but keep increment atomic
    const incrementPromise = db.blogPost.update({ where: { id: post.id }, data: { viewCount: { increment: 1 } } }).catch(() => null);

    // Get related articles (same category, different id) in parallel
    let relatedPromise: Promise<Record<string, unknown>[]> = Promise.resolve([]);
    if (post.categoryId) {
      relatedPromise = db.blogPost.findMany({
        where: { id: { not: post.id }, categoryId: post.categoryId, status: 'PUBLISHED' },
        take: 3,
        orderBy: { publishedAt: 'desc' },
        select: { id: true, title: true, slug: true, excerpt: true, coverImage: true, readingTime: true, publishedAt: true },
      }).then(raw => raw.map(toRelatedDTO));
    }

    const [, related] = await Promise.all([incrementPromise, relatedPromise]);

    const dto = toArticleDTO(post as unknown as Record<string, unknown>);
    // Reflect incremented viewCount optimistically
    dto.viewCount = (dto.viewCount || 0) + 1;
    return NextResponse.json({ ...dto, related }, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    });
  } catch (error) {
    console.error('Blog slug GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch article' }, { status: 500 });
  }
}