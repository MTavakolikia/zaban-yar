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
    if (!userId || typeof userId !== 'string') {
      return NextResponse.json({ error: 'Invalid user' }, { status: 400 });
    }
    const post = await db.blogPost.findUnique({ where: { slug }, select: { id: true, status: true } });
    if (!post || post.status !== 'PUBLISHED') return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const existing = await db.articleLike.findUnique({ where: { postId_userId: { postId: post.id, userId } } });
    if (existing) {
      await db.$transaction(async (tx) => {
        await tx.articleLike.delete({ where: { id: existing.id } });
        const p = await tx.blogPost.findUnique({ where: { id: post.id }, select: { likeCount: true } });
        if ((p?.likeCount ?? 0) > 0) {
          await tx.blogPost.update({ where: { id: post.id }, data: { likeCount: { decrement: 1 } } });
        }
      });
      return NextResponse.json({ liked: false });
    }
    await db.$transaction(async (tx) => {
      await tx.articleLike.create({ data: { postId: post.id, userId } });
      await tx.blogPost.update({ where: { id: post.id }, data: { likeCount: { increment: 1 } } });
    });
    return NextResponse.json({ liked: true }, { status: 201 });
  } catch (error) {
    console.error('like toggle error:', error);
    return NextResponse.json({ error: 'Failed to toggle like' }, { status: 500 });
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const guard = await guardApiRequest(req, 'public-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const { slug } = await params;
    const sessionUser = await getSessionUser(req);
    if (!sessionUser) return NextResponse.json({ liked: false, authenticated: false });
    const post = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
    if (!post) return NextResponse.json({ liked: false });
    const existing = await db.articleLike.findUnique({ where: { postId_userId: { postId: post.id, userId: sessionUser.id } } });
    return NextResponse.json({ liked: !!existing, authenticated: true });
  } catch {
    return NextResponse.json({ liked: false });
  }
}