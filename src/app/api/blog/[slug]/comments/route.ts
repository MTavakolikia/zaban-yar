import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

interface CommentDTO {
  id: string;
  authorName: string | null;
  content: string;
  status: string;
  createdAt: string;
  replies: CommentDTO[];
}

function toCommentDTO(raw: { id: string; authorName: string | null; content: string; status: string; createdAt: Date; replies?: { id: string; authorName: string | null; content: string; status: string; createdAt: Date }[] }): CommentDTO {
  return {
    id: raw.id,
    authorName: raw.authorName ?? null,
    content: raw.content,
    status: raw.status,
    createdAt: new Date(raw.createdAt).toISOString(),
    replies: (raw.replies ?? []).map(toCommentDTO),
  };
}

const COMMENT_MAX_LENGTH = 1000;
const COMMENT_MIN_LENGTH = 3;

function sanitizeInput(str: string): string {
  return str.replace(/[<>]/g, '').trim();
}
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const post = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    const url = new URL(req.url);
    const page = Math.min(Math.max(parseInt(url.searchParams.get('page') || '1') || 1, 1), 100);
    const limitRaw = parseInt(url.searchParams.get('limit') || '20') || 20;
    const limit = Math.min(Math.max(limitRaw, 1), 50);
    const skip = (page - 1) * limit;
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
          },
        },
      }),
      db.blogComment.count({ where: { postId: post.id, status: 'APPROVED', parentId: null } }),
    ]);
    return NextResponse.json({ comments: comments.map(toCommentDTO), pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const body = await req.json();
    const post = await db.blogPost.findUnique({ where: { slug }, select: { id: true, status: true } });
    if (!post || post.status !== 'PUBLISHED') return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    const authorNameRaw = typeof body.authorName === 'string' ? body.authorName.trim() : '';
    const authorEmailRaw = typeof body.authorEmail === 'string' ? body.authorEmail.trim() : '';
    const contentRaw = typeof body.content === 'string' ? body.content.trim() : '';
    const parentId = typeof body.parentId === 'string' ? body.parentId.trim() : null;

    if (!contentRaw || contentRaw.length < COMMENT_MIN_LENGTH) {
      return NextResponse.json({ error: `Content must be at least ${COMMENT_MIN_LENGTH} characters` }, { status: 400 });
    }
    if (contentRaw.length > COMMENT_MAX_LENGTH) {
      return NextResponse.json({ error: `Content must be at most ${COMMENT_MAX_LENGTH} characters` }, { status: 400 });
    }
    if (!authorNameRaw || authorNameRaw.length < 2 || authorNameRaw.length > 50) {
      return NextResponse.json({ error: 'Author name must be 2-50 characters' }, { status: 400 });
    }
    if (authorEmailRaw && !isValidEmail(authorEmailRaw)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
    }
    if (!authorEmailRaw) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Validate parentId if provided
    if (parentId) {
      const parent = await db.blogComment.findUnique({ where: { id: parentId }, select: { postId: true, parentId: true } });
      if (!parent || parent.postId !== post.id) {
        return NextResponse.json({ error: 'Invalid parent comment' }, { status: 400 });
      }
      if (parent.parentId !== null) {
        return NextResponse.json({ error: 'Cannot reply to a reply (max depth 1)' }, { status: 400 });
      }
    }

    const sanitizedContent = sanitizeInput(contentRaw);
    const sanitizedName = sanitizeInput(authorNameRaw);

    const comment = await db.blogComment.create({
      data: {
        postId: post.id,
        authorName: sanitizedName.slice(0, 50),
        authorEmail: authorEmailRaw.slice(0, 100),
        content: sanitizedContent.slice(0, COMMENT_MAX_LENGTH),
        parentId: parentId || null,
        status: 'PENDING',
      },
    });
    // Increment commentCount optimistically (pending still counts for awaiting moderation? but keep pending separate)
    // Don't increment until approved – keep as is

    return NextResponse.json({
      id: comment.id,
      authorName: comment.authorName,
      content: comment.content,
      status: comment.status,
      createdAt: new Date(comment.createdAt).toISOString(),
    }, { status: 201 });
  } catch (error) {
    console.error('comment POST error:', error);
    return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 });
  }
}
