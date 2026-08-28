import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://zabanyar.com';

function escapeXml(str: string): string {
  // Handle CDATA edge: if contains ]]> split
  const safe = str.replace(/\]\]>/g, ']]]]><![CDATA[>');
  return safe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRfc822(date: Date): string {
  return date.toUTCString();
}

export async function GET() {
  let posts: Array<{ title: string; slug: string; excerpt: string | null; publishedAt: Date | null; category: { name: string } | null; tags: Array<{ tag: { name: string } }> }> = [];
  try {
    posts = await db.blogPost.findMany({
      where: { status: 'PUBLISHED', publishedAt: { not: null } },
      take: 20,
      orderBy: { publishedAt: 'desc' },
      select: {
        title: true,
        slug: true,
        excerpt: true,
        publishedAt: true,
        updatedAt: true,
        category: { select: { name: true } },
        tags: { include: { tag: { select: { name: true } } } },
      },
    });
  } catch (e) {
    console.warn('[feed.xml] DB unavailable', e);
    posts = [];
  }

  const items = posts
    .map((post) => {
      if (!post.publishedAt) return '';
      const link = `${SITE_URL}/blog/${post.slug}`;
      const categories = [
        post.category ? `<category>${escapeXml(post.category.name)}</category>` : '',
        ...post.tags.map((pt) => `<category>${escapeXml(pt.tag.name)}</category>`),
      ]
        .filter(Boolean)
        .join('\n        ');

      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <description>${escapeXml(post.excerpt || '')}</description>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${toRfc822(post.publishedAt)}</pubDate>
      ${categories}
    </item>`;
    })
    .filter(Boolean)
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>بلاگ زبان‌یار</title>
    <description>مقالات و آموزش‌های زبان‌یار — بهترین منبع برای یادگیری زبان‌های خارجی با روش‌های نوین و مدرن</description>
    <link>${SITE_URL}</link>
    <language>fa</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
    <lastBuildDate>${toRfc822(new Date())}</lastBuildDate>
    <generator>ZabanYar</generator>
${items}
  </channel>
</rss>`;

  return new NextResponse(xml.trim(), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=600',
    },
  });
}