import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { guardApiRequest } from '@/lib/security/api-guard';

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const guard = await guardApiRequest(req, 'user-write', { allowedMethods: ['POST'] });
  if (!guard.ok) return guard.response;

  try {
    const { slug } = await params;
    const sessionUser = await getSessionUser(req);
    if (!sessionUser) {
      return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });
    }
    const userId = sessionUser.id;
    const post = await db.blogPost.findUnique({ where: { slug }, select: { id: true, status: true } });
    if (!post || post.status !== 'PUBLISHED') return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const existing = await db.articleBookmark.findUnique({ where: { postId_userId: { postId: post.id, userId } } });
    if (existing) {
      await db.articleBookmark.delete({ where: { id: existing.id } });
      return NextResponse.json({ bookmarked: false });
    }
    await db.articleBookmark.create({ data: { postId: post.id, userId } });
    return NextResponse.json({ bookmarked: true }, { status: 201 });
  } catch (error) {
    console.error('bookmark toggle error:', error);
    return NextResponse.json({ error: 'Failed to toggle bookmark' }, { status: 500 });
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const guard = await guardApiRequest(req, 'public-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const { slug } = await params;
    const sessionUser = await getSessionUser(req);
    if (!sessionUser) return NextResponse.json({ bookmarked: false, authenticated: false });
    const post = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
    if (!post) return NextResponse.json({ bookmarked: false });
    const existing = await db.articleBookmark.findUnique({ where: { postId_userId: { postId: post.id, userId: sessionUser.id } } });
    return NextResponse.json({ bookmarked: !!existing, authenticated: true });
  } catch {
    return NextResponse.json({ bookmarked: false });
  }
}