import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { guardApiRequest, securityErrorResponse } from '@/lib/security/api-guard';
import { readJson, paginationFrom } from '@/lib/security/validation';
import { sanitizePlainText, normaliseEmail } from '@/lib/security/sanitization';
import { LIMITS } from '@/lib/security/config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface CommentDTO {
  id: string;
  authorName: string | null;
  content: string;
  status: string;
  createdAt: string;
  replies: CommentDTO[];
}

function toCommentDTO(raw: {
  id: string;
  authorName: string | null;
  content: string;
  status: string;
  createdAt: Date;
  replies?: {
    id: string;
    authorName: string | null;
    content: string;
    status: string;
    createdAt: Date;
  }[];
}): CommentDTO {
  return {
    id: raw.id,
    authorName: raw.authorName ?? null,
    content: sanitizePlainText(raw.content, 1000),
    status: raw.status,
    createdAt: new Date(raw.createdAt).toISOString(),
    replies: (raw.replies ?? []).map(toCommentDTO),
  };
}

const COMMENT_MAX_LENGTH = 1000;
const COMMENT_MIN_LENGTH = 3;

const createCommentSchema = z.object({
  authorName: z.string().trim().min(2).max(50),
  authorEmail: z.string().trim().email().max(254),
  content: z.string().trim().min(COMMENT_MIN_LENGTH).max(COMMENT_MAX_LENGTH),
  parentId: z.string().trim().min(1).max(128).nullish(),
});

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const guard = await guardApiRequest(req, 'public-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const { slug } = await params;
    const post = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    const { page, limit, skip } = paginationFrom(req.url);

    const [comments, total] = await Promise.all([
      db.blogComment.findMany({
        where: { postId: post.id, status: 'APPROVED', parentId: null },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          replies: {
            where: { status: 'APPROVED' },
            orderBy: { createdAt: 'asc' },
            take: 50,
          },
        },
      }),
      db.blogComment.count({ where: { postId: post.id, status: 'APPROVED', parentId: null } }),
    ]);

    return NextResponse.json(
      {
        comments: comments.map(toCommentDTO),
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
      { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' } }
    );
  } catch (error) {
    return securityErrorResponse(error, guard.requestId);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const guard = await guardApiRequest(req, 'comment-write', { allowedMethods: ['POST'] });
  if (!guard.ok) return guard.response;

  try {
    const { slug } = await params;
    const body = await readJson(req, createCommentSchema, {
      maxBytes: Math.min(LIMITS.bodyBytes.write, 16 * 1024),
    });

    const post = await db.blogPost.findUnique({
      where: { slug },
      select: { id: true, status: true },
    });
    if (!post || post.status !== 'PUBLISHED') {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const parentId = body.parentId ?? null;
    if (parentId) {
      const parent = await db.blogComment.findUnique({
        where: { id: parentId },
        select: { postId: true, parentId: true },
      });
      if (!parent || parent.postId !== post.id) {
        return NextResponse.json({ error: 'Invalid parent comment' }, { status: 400 });
      }
      if (parent.parentId !== null) {
        return NextResponse.json(
          { error: 'Cannot reply to a reply (max depth 1)' },
          { status: 400 }
        );
      }
    }

    const comment = await db.blogComment.create({
      data: {
        postId: post.id,
        authorName: sanitizePlainText(body.authorName, 50),
        authorEmail: normaliseEmail(body.authorEmail).slice(0, 254),
        content: sanitizePlainText(body.content, COMMENT_MAX_LENGTH),
        parentId,
        status: 'PENDING',
      },
    });

    return NextResponse.json(
      {
        id: comment.id,
        authorName: comment.authorName,
        content: comment.content,
        status: comment.status,
        createdAt: new Date(comment.createdAt).toISOString(),
      },
      { status: 201, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    return securityErrorResponse(error, guard.requestId);
  }
}
