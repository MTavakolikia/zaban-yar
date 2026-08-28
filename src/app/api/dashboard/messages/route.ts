import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, isAdminUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });
    const admin = await isAdminUser(user.id);
    const where = admin ? {} : { OR: [{ participant1: user.id }, { participant2: user.id }] };
    const data = await db.conversation.findMany({
      where,
      take: 50,
      orderBy: { lastMessageAt: 'desc' },
      include: { messages: { take: 1, orderBy: { createdAt: 'desc' } } },
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('messages API error:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}