import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { guardApiRequest, securityErrorResponse } from '@/lib/security/api-guard';
import { readJson } from '@/lib/security/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .regex(/^[A-Za-z0-9_-]+$/, 'Invalid coupon code'),
  amount: z.coerce.number().min(0).max(1_000_000),
});

export async function POST(req: NextRequest) {
  const guard = await guardApiRequest(req, 'coupon-validate', { allowedMethods: ['POST'] });
  if (!guard.ok) return guard.response;

  try {
    const body = await readJson(req, couponSchema, { maxBytes: 2 * 1024 });
    const codeRaw = body.code.toUpperCase();

    const coupon = await db.coupon.findUnique({ where: { code: codeRaw } });
    if (!coupon) return NextResponse.json({ valid: false, error: 'Coupon not found' }, { status: 404 });
    if (!coupon.isActive) return NextResponse.json({ valid: false, error: 'Coupon inactive' });

    const now = new Date();
    if (coupon.validFrom && coupon.validFrom > now) {
      return NextResponse.json({ valid: false, error: 'Coupon not yet valid' });
    }
    if (coupon.validUntil && coupon.validUntil < now) {
      return NextResponse.json({ valid: false, error: 'Coupon expired' });
    }
    if (coupon.maxUses != null && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({ valid: false, error: 'Coupon usage limit reached' });
    }
    if (coupon.minAmount != null && body.amount < coupon.minAmount) {
      return NextResponse.json({ valid: false, error: `Minimum amount is ${coupon.minAmount}` });
    }

    let discount = 0;
    if (coupon.type === 'PERCENT') {
      discount = Number((body.amount * (coupon.value / 100)).toFixed(2));
    } else if (coupon.type === 'FIXED') {
      discount = Math.min(coupon.value, body.amount);
    } else {
      return NextResponse.json({ valid: false, error: 'Invalid coupon type' });
    }

    return NextResponse.json(
      {
        valid: true,
        coupon: { code: coupon.code, type: coupon.type, value: coupon.value },
        discount,
        finalAmount: Number((body.amount - discount).toFixed(2)),
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    return securityErrorResponse(error, guard.requestId);
  }
}
