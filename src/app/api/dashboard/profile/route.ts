import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser } from '@/lib/auth';
import { guardApiRequest, securityErrorResponse } from '@/lib/security/api-guard';
import { readJson } from '@/lib/security/validation';
import { sanitizePlainText } from '@/lib/security/sanitization';
import { audit } from '@/lib/security/logging/audit-logger';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(50).optional(),
    displayName: z.string().trim().max(50).optional(),
    bio: z.string().trim().max(500).optional(),
    locale: z.enum(['fa', 'en']).optional(),
  })
  .strict();

export async function GET(req: NextRequest) {
  const guard = await guardApiRequest(req, 'dashboard-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });

    const dbUser = await db.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        name: true,
        displayName: true,
        avatar: true,
        bio: true,
        role: true,
        locale: true,
        isVerified: true,
        createdAt: true,
      },
    });
    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    return NextResponse.json(dbUser, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return securityErrorResponse(error, guard.requestId);
  }
}

export async function PUT(req: NextRequest) {
  const guard = await guardApiRequest(req, 'profile-write', { allowedMethods: ['PUT', 'PATCH'] });
  if (!guard.ok) return guard.response;

  try {
    const user = await getSessionUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 });

    const body = await readJson(req, updateProfileSchema, { maxBytes: 8 * 1024 });

    const data: {
      name?: string;
      displayName?: string | null;
      bio?: string | null;
      locale?: string;
    } = {};
    if (body.name !== undefined) data.name = sanitizePlainText(body.name, 50);
    if (body.displayName !== undefined) data.displayName = sanitizePlainText(body.displayName, 50) || null;
    if (body.bio !== undefined) data.bio = sanitizePlainText(body.bio, 500) || null;
    if (body.locale !== undefined) data.locale = body.locale;

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: 'No valid fields' }, { status: 400 });
    }

    const updated = await db.user.update({
      where: { id: user.id },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        displayName: true,
        avatar: true,
        bio: true,
        role: true,
        locale: true,
      },
    });

    audit({
      userId: user.id,
      action: 'profile.updated',
      resource: 'user',
      resourceId: user.id,
      request: req,
      metadata: { fields: Object.keys(data) },
    });

    return NextResponse.json(updated, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return securityErrorResponse(error, guard.requestId);
  }
}
