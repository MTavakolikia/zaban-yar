import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, isAdminUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });
    const admin = await isAdminUser(user.id);
    const where = admin ? {} : { userId: user.id };
    const data = await db.supportTicket.findMany({ where, take: 50, orderBy: { createdAt: 'desc' }, include: { user: { select: { id: true, name: true, email: true } } } });
    return NextResponse.json(data);
  } catch (error) {
    console.error('support API error:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}