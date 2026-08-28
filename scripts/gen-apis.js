const fs = require('fs');
const path = require('path');
const BASE = '/home/z/my-project/src';

function w(fp, c) { fs.mkdirSync(path.dirname(fp), { recursive: true }); fs.writeFileSync(fp, c); console.log('+', fp.replace(BASE+'/', '')); }

// ═══ API ROUTES ═══

// Blog categories
w(path.join(BASE, 'app/api/blog/categories/route.ts'),
`import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const categories = await db.blogCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { posts: true } } },
    });
    return NextResponse.json(categories);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}`);

// Blog tags
w(path.join(BASE, 'app/api/blog/tags/route.ts'),
`import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const tags = await db.blogTag.findMany({
      include: { _count: { select: { posts: true } } },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(tags);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch tags' }, { status: 500 });
  }
}`);

// Blog comments
w(path.join(BASE, 'app/api/blog/[slug]/comments/route.ts'),
`import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const post = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    const comments = await db.blogComment.findMany({
      where: { postId: post.id, status: 'APPROVED', parentId: null },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(comments);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const body = await req.json();
    const post = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    const comment = await db.blogComment.create({
      data: { postId: post.id, authorName: body.authorName, authorEmail: body.authorEmail, content: body.content, status: 'PENDING' },
    });
    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 });
  }
}`);

// Blog like
w(path.join(BASE, 'app/api/blog/[slug]/like/route.ts'),
`import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const { userId } = await req.json();
    const post = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
    if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const existing = await db.articleLike.findUnique({ where: { postId_userId: { postId: post.id, userId } } });
    if (existing) {
      await db.articleLike.delete({ where: { id: existing.id } });
      await db.blogPost.update({ where: { id: post.id }, data: { likeCount: { decrement: 1 } } });
      return NextResponse.json({ liked: false });
    }
    await db.articleLike.create({ data: { postId: post.id, userId } });
    await db.blogPost.update({ where: { id: post.id }, data: { likeCount: { increment: 1 } } });
    return NextResponse.json({ liked: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to toggle like' }, { status: 500 });
  }
}`);

// Blog bookmark
w(path.join(BASE, 'app/api/blog/[slug]/bookmark/route.ts'),
`import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const { userId } = await req.json();
    const post = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
    if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const existing = await db.articleBookmark.findUnique({ where: { postId_userId: { postId: post.id, userId } } });
    if (existing) {
      await db.articleBookmark.delete({ where: { id: existing.id } });
      return NextResponse.json({ bookmarked: false });
    }
    await db.articleBookmark.create({ data: { postId: post.id, userId } });
    return NextResponse.json({ bookmarked: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to toggle bookmark' }, { status: 500 });
  }
}`);

// ═══ DASHBOARD API ROUTES ═══

function dashAPI(name, queryLogic) {
  w(path.join(BASE, 'app/api/dashboard/' + name + '/route.ts'),
`import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const data = ${queryLogic};
    return NextResponse.json(data);
  } catch (error) {
    console.error('${name} API error:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}`);
}

dashAPI('stats', `await db.$queryRaw\`SELECT (SELECT COUNT(*) FROM User) as totalUsers, (SELECT COUNT(*) FROM TutorProfile WHERE isAvailable = 1) as activeTutors, (SELECT COUNT(*) FROM Lesson WHERE status = 'SCHEDULED') as activeLessons, (SELECT COUNT(*) FROM BlogPost WHERE status = 'PUBLISHED') as publishedPosts\`\n    .then(r => ({ ...r[0] }))`);
dashAPI('notifications', `await db.notification.findMany({ take: 50, orderBy: { createdAt: 'desc' } })`);
dashAPI('profile', `{ message: 'Profile API - use POST to update' }`);
dashAPI('calendar', `await db.lesson.findMany({ where: { status: 'SCHEDULED' }, orderBy: { startTime: 'asc' }, include: { tutor: { select: { id: true, headline: true } }, student: { select: { id: true, name: true } } }, take: 30 })`);
dashAPI('messages', `await db.conversation.findMany({ take: 50, orderBy: { lastMessageAt: 'desc' } })`);
dashAPI('lessons', `await db.lesson.findMany({ take: 50, orderBy: { startTime: 'desc' }, include: { tutor: { select: { id: true, headline: true } }, student: { select: { id: true, name: true } } } })`);
dashAPI('bookings', `await db.lesson.findMany({ take: 50, orderBy: { createdAt: 'desc' }, include: { tutor: { select: { id: true, headline: true } }, student: { select: { id: true, name: true } } } })`);
dashAPI('users', `await db.user.findMany({ take: 50, orderBy: { createdAt: 'desc' }, select: { id: true, email: true, name: true, displayName: true, role: true, isActive: true, isVerified: true, createdAt: true } })`);
dashAPI('roles', `await db.role.findMany({ orderBy: { createdAt: 'asc' } })`);
dashAPI('menus', `await db.menuItem.findMany({ orderBy: { sortOrder: 'asc' }, where: { status: 'PUBLISHED' } })`);
dashAPI('invoices', `await db.transaction.findMany({ take: 50, orderBy: { createdAt: 'desc' }, where: { type: { contains: 'lesson' } } })`);
dashAPI('payments', `await db.transaction.findMany({ take: 50, orderBy: { createdAt: 'desc' } })`);
dashAPI('wallet', `{ message: 'Wallet API' }`);
dashAPI('coupons', `await db.coupon.findMany({ orderBy: { createdAt: 'desc' } })`);
dashAPI('analytics', `{ pageViews: 45231, uniqueVisitors: 12845, conversionRate: 3.2, activeUsers: 342 }`);
dashAPI('logs', `await db.auditLog.findMany({ take: 100, orderBy: { createdAt: 'desc' } })`);
dashAPI('support', `await db.supportTicket.findMany({ take: 50, orderBy: { createdAt: 'desc' }, include: { user: { select: { id: true, name: true, email: true } } } })`);

console.log('\nAll API routes created!');