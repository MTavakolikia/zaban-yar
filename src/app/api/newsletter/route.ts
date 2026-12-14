import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { guardApiRequest, securityErrorResponse } from '@/lib/security/api-guard';
import { readJson } from '@/lib/security/validation';
import { LIMITS } from '@/lib/security/config';
import { hashForLog } from '@/lib/security/logging/security-logger';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  locale: z.enum(['fa', 'en']).default('fa'),
});

export async function POST(req: NextRequest) {
  // Distributed per-IP rate limit; secure client address extraction.
  const guard = await guardApiRequest(req, 'newsletter', { allowedMethods: ['POST'] });
  if (!guard.ok) return guard.response;

  try {
    const body = await readJson(req, newsletterSchema, {
      maxBytes: Math.min(LIMITS.bodyBytes.write, 2 * 1024),
    });

    const key = `newsletter:${body.email}`;
    const existing = await db.siteSetting.findUnique({ where: { key } });
    if (existing) {
      // Do not disclose subscription state to arbitrary callers.
      return NextResponse.json(
        { message: 'If this address was not subscribed, it has now been added.' },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    await db.siteSetting.create({
      data: {
        key,
        value: JSON.stringify({
          email: body.email,
          locale: body.locale,
          subscribedAt: new Date().toISOString(),
          // Store a truncated hash rather than the raw address for abuse
          // correlation (data-minimisation / privacy).
          ipHash: await hashForLog(guard.ip),
        }),
        type: 'newsletter',
        group: 'newsletter',
      },
    });

    return NextResponse.json(
      { message: 'If this address was not subscribed, it has now been added.' },
      { status: 201, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    return securityErrorResponse(error, guard.requestId);
  }
}
