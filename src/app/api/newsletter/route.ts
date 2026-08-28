import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

// Simple in-memory rate limit (per IP, 5 per minute)
const rateLimit = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimit.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimit.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 5) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (!checkRateLimit(ip)) {
      return NextResponse.json({ error: 'Too many requests, try again later' }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const emailRaw = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const locale = typeof body.locale === 'string' ? body.locale.slice(0, 10) : 'fa';

    if (!emailRaw || !isValidEmail(emailRaw)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    // Store in SiteSetting or create a simple record; use AuditLog for now and SiteSetting upsert
    // Check if already subscribed
    const existing = await db.siteSetting.findUnique({ where: { key: `newsletter:${emailRaw}` } });
    if (existing) {
      return NextResponse.json({ message: 'Already subscribed', alreadySubscribed: true });
    }

    await db.siteSetting.create({
      data: {
        key: `newsletter:${emailRaw}`,
        value: JSON.stringify({ email: emailRaw, locale, subscribedAt: new Date().toISOString(), ip }),
        type: 'newsletter',
        group: 'newsletter',
      },
    });

    return NextResponse.json({ message: 'Subscribed successfully' }, { status: 201 });
  } catch (error) {
    console.error('newsletter POST error:', error);
    return NextResponse.json({ error: 'Failed to subscribe' }, { status: 500 });
  }
}
