import { db } from '@/lib/db';
import { guardApiRequest } from '@/lib/security/api-guard';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, isAdminUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const guard = await guardApiRequest(req, 'dashboard-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });
    const admin = await isAdminUser(user.id);
    if (!admin) return NextResponse.json({ error: 'Forbidden', code: 'FORBIDDEN' }, { status: 403 });

    const data = await db.coupon.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json(data);
  } catch (error) {
    console.error('coupons API error:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const guard = await guardApiRequest(req, 'admin-write', { allowedMethods: ['POST'] });
  if (!guard.ok) return guard.response;

  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });
    const admin = await isAdminUser(user.id);
    if (!admin) return NextResponse.json({ error: 'Forbidden', code: 'FORBIDDEN' }, { status: 403 });

    const body = await req.json();
    const code = typeof body.code === 'string' ? body.code.trim().toUpperCase().slice(0, 32) : '';
    const type = typeof body.type === 'string' ? body.type.trim().toUpperCase() : '';
    const value = Number(body.value);

    if (!code || code.length < 3) return NextResponse.json({ error: 'Code must be 3-32 chars' }, { status: 400 });
    if (!['PERCENT', 'FIXED'].includes(type)) return NextResponse.json({ error: 'Type must be PERCENT or FIXED' }, { status: 400 });
    if (!Number.isFinite(value) || value <= 0) return NextResponse.json({ error: 'Invalid value' }, { status: 400 });
    if (type === 'PERCENT' && value > 100) return NextResponse.json({ error: 'Percent cannot exceed 100' }, { status: 400 });

    const existing = await db.coupon.findUnique({ where: { code } });
    if (existing) return NextResponse.json({ error: 'Coupon code already exists' }, { status: 409 });

    const coupon = await db.coupon.create({
      data: {
        code,
        type,
        value,
        minAmount: body.minAmount ? Number(body.minAmount) : null,
        maxUses: body.maxUses ? Math.floor(Number(body.maxUses)) : null,
        validFrom: body.validFrom ? new Date(body.validFrom) : null,
        validUntil: body.validUntil ? new Date(body.validUntil) : null,
        isActive: body.isActive ?? true,
      },
    });
    return NextResponse.json(coupon, { status: 201 });
  } catch (error) {
    console.error('coupon POST error:', error);
    return NextResponse.json({ error: 'Failed to create coupon' }, { status: 500 });
  }
}