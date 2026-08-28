import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const codeRaw = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
    const amountRaw = Number(body.amount ?? 0);

    if (!codeRaw) return NextResponse.json({ valid: false, error: 'Code required' }, { status: 400 });
    if (!Number.isFinite(amountRaw) || amountRaw < 0) return NextResponse.json({ valid: false, error: 'Invalid amount' }, { status: 400 });

    const coupon = await db.coupon.findUnique({ where: { code: codeRaw } });
    if (!coupon) return NextResponse.json({ valid: false, error: 'Coupon not found' }, { status: 404 });
    if (!coupon.isActive) return NextResponse.json({ valid: false, error: 'Coupon inactive' });

    const now = new Date();
    if (coupon.validFrom && coupon.validFrom > now) return NextResponse.json({ valid: false, error: 'Coupon not yet valid' });
    if (coupon.validUntil && coupon.validUntil < now) return NextResponse.json({ valid: false, error: 'Coupon expired' });
    if (coupon.maxUses != null && coupon.usedCount >= coupon.maxUses) return NextResponse.json({ valid: false, error: 'Coupon usage limit reached' });
    if (coupon.minAmount != null && amountRaw < coupon.minAmount) return NextResponse.json({ valid: false, error: `Minimum amount is ${coupon.minAmount}` });

    let discount = 0;
    if (coupon.type === 'PERCENT') discount = Number((amountRaw * (coupon.value / 100)).toFixed(2));
    else if (coupon.type === 'FIXED') discount = Math.min(coupon.value, amountRaw);
    else return NextResponse.json({ valid: false, error: 'Invalid coupon type' });

    const finalAmount = Number((amountRaw - discount).toFixed(2));

    return NextResponse.json({
      valid: true,
      coupon: { code: coupon.code, type: coupon.type, value: coupon.value },
      discount,
      finalAmount,
    });
  } catch (error) {
    console.error('coupon validate error:', error);
    return NextResponse.json({ error: 'Failed to validate coupon' }, { status: 500 });
  }
}
