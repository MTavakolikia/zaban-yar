import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, isAdminUser } from '@/lib/auth';
import { guardApiRequest } from '@/lib/security/api-guard';

// --- Validation helpers ---
const ALLOWED_TARGETS = ['_self', '_blank', '_parent', '_top'];
const ALLOWED_LOCATIONS = ['main', 'footer', 'mobile', 'dashboard', 'sidebar'];
const ALLOWED_STATUS = ['PUBLISHED', 'DRAFT', 'ARCHIVED'];
const URL_SAFE_RE = /^(https?:\/\/|\/|#)[^\s]*$/i;
const ICON_SAFE_RE = /^[a-zA-Z0-9\-_:\s]*$/;

function isSafeUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('javascript:') || url.startsWith('data:') || url.startsWith('vbscript:')) return false;
  return URL_SAFE_RE.test(url);
}

async function requireAdmin(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) return { error: NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 }) };
  const admin = await isAdminUser(user.id);
  if (!admin) return { error: NextResponse.json({ error: 'Forbidden', code: 'FORBIDDEN' }, { status: 403 }) };
  return { user };
}

// GET — list all menu items (public can filter by location/status=PUBLISHED, admin sees all)
export async function GET(req: NextRequest) {
  const guard = await guardApiRequest(req, 'public-read', { allowedMethods: ['GET'] });
  if (!guard.ok) return guard.response;

  try {
    const { searchParams } = new URL(req.url);
    const location = searchParams.get('location') || undefined;
    const status = searchParams.get('status') || undefined;

    const user = await getSessionUser(req);
    const isAdmin = user ? await isAdminUser(user.id) : false;

    const where: Record<string, unknown> = {};
    if (location) {
      if (!ALLOWED_LOCATIONS.includes(location)) {
        return NextResponse.json({ error: 'Invalid location' }, { status: 400 });
      }
      where.menuLocation = location;
    }

    // Authorization first: unauthenticated and non-admin callers can never read
    // draft/archived menu items, regardless of the query string.
    if (isAdmin) {
      if (status) {
        if (!ALLOWED_STATUS.includes(status)) {
          return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
        }
        where.status = status;
      }
    } else {
      where.status = 'PUBLISHED';
    }

    const items = await db.menuItem.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      include: {
        children: {
          where: isAdmin ? undefined : { status: 'PUBLISHED' },
          orderBy: { sortOrder: 'asc' },
        },
        parent: { select: { id: true, title: true } },
      },
    });

    // Build tree
    const map = new Map<string, (typeof items)[0] & { children: (typeof items)[0][] }>();
    const roots: (typeof items)[0][] = [];

    for (const item of items) {
      map.set(item.id, { ...item, children: [] as (typeof items)[0][] });
    }
    for (const item of items) {
      const node = map.get(item.id)!;
      if (item.parentId && map.has(item.parentId)) {
        (map.get(item.parentId) as { children: (typeof items)[0][] }).children.push(node);
      } else {
        roots.push(node);
      }
    }

    return NextResponse.json({ items: roots, flat: items });
  } catch (error) {
    console.error('menus GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch menus' }, { status: 500 });
  }
}

// POST — create a new menu item
export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdmin(req);
    if ('error' in auth) return auth.error;
    const body = await req.json();
    const { title, url, icon, parentId, menuLocation, target, sortOrder, isVisible, isOpenInNew, roles, locale, status } = body;

    if (!title || typeof title !== 'string' || title.trim().length < 2 || title.trim().length > 100) {
      return NextResponse.json({ error: 'Title must be 2-100 characters' }, { status: 400 });
    }
    if (url && typeof url === 'string' && url.trim() && !isSafeUrl(url.trim())) {
      return NextResponse.json({ error: 'Invalid URL (must be http/https, /, or # and not javascript:)' }, { status: 400 });
    }
    if (icon && typeof icon === 'string' && icon.length > 100) {
      return NextResponse.json({ error: 'Icon too long' }, { status: 400 });
    }
    if (icon && typeof icon === 'string' && icon && !ICON_SAFE_RE.test(icon)) {
      return NextResponse.json({ error: 'Invalid icon value' }, { status: 400 });
    }
    if (menuLocation && !ALLOWED_LOCATIONS.includes(menuLocation)) {
      return NextResponse.json({ error: 'Invalid menuLocation' }, { status: 400 });
    }
    if (target && !ALLOWED_TARGETS.includes(target)) {
      return NextResponse.json({ error: 'Invalid target' }, { status: 400 });
    }
    if (status && !ALLOWED_STATUS.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }
    if (sortOrder !== undefined && (typeof sortOrder !== 'number' || sortOrder < 0 || sortOrder > 10000)) {
      return NextResponse.json({ error: 'Invalid sortOrder' }, { status: 400 });
    }
    if (parentId) {
      const parent = await db.menuItem.findUnique({ where: { id: parentId }, select: { id: true } });
      if (!parent) return NextResponse.json({ error: 'Parent not found' }, { status: 400 });
      // Prevent depth > 3 or circular
      if (parentId === (body.id || '')) return NextResponse.json({ error: 'Circular reference' }, { status: 400 });
    }
    // Validate roles is array of strings
    let rolesJson = '[]';
    if (roles !== undefined) {
      if (!Array.isArray(roles) || !roles.every((r: unknown) => typeof r === 'string')) {
        return NextResponse.json({ error: 'roles must be string[]' }, { status: 400 });
      }
      rolesJson = JSON.stringify(roles.slice(0, 20));
    }

    const item = await db.menuItem.create({
      data: {
        title: title.trim().slice(0, 100),
        url: url ? String(url).trim().slice(0, 500) : null,
        icon: icon ? String(icon).trim().slice(0, 100) : null,
        parentId: parentId || null,
        menuLocation: menuLocation || 'main',
        target: target || '_self',
        sortOrder: typeof sortOrder === 'number' ? Math.floor(sortOrder) : 0,
        isVisible: typeof isVisible === 'boolean' ? isVisible : true,
        isOpenInNew: typeof isOpenInNew === 'boolean' ? isOpenInNew : false,
        roles: rolesJson,
        locale: locale ? String(locale).slice(0, 10) : null,
        status: status || 'DRAFT',
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error('menus POST error:', error);
    return NextResponse.json({ error: 'Failed to create menu item' }, { status: 500 });
  }
}

// PUT — update a menu item (expects { id, ...fields }) — whitelist fields
export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdmin(req);
    if ('error' in auth) return auth.error;
    const body = await req.json();
    const { id, ...fields } = body;

    if (!id || typeof id !== 'string') {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const allowedFields = ['title', 'url', 'icon', 'parentId', 'menuLocation', 'target', 'sortOrder', 'isVisible', 'isOpenInNew', 'roles', 'locale', 'status'] as const;
    const data: Record<string, unknown> = {};
    for (const key of allowedFields) {
      if (key in fields) data[key] = fields[key];
    }

    // Validate provided fields
    if ('title' in data) {
      const t = String(data.title).trim();
      if (t.length < 2 || t.length > 100) return NextResponse.json({ error: 'Title must be 2-100 chars' }, { status: 400 });
      data.title = t;
    }
    if ('url' in data && data.url) {
      const u = String(data.url).trim();
      if (u && !isSafeUrl(u)) return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
      data.url = u.slice(0, 500) || null;
    }
    if ('icon' in data && data.icon) {
      const ic = String(data.icon).trim();
      if (ic.length > 100) return NextResponse.json({ error: 'Icon too long' }, { status: 400 });
      if (ic && !ICON_SAFE_RE.test(ic)) return NextResponse.json({ error: 'Invalid icon' }, { status: 400 });
      data.icon = ic.slice(0, 100) || null;
    }
    if ('menuLocation' in data && data.menuLocation && !ALLOWED_LOCATIONS.includes(String(data.menuLocation))) {
      return NextResponse.json({ error: 'Invalid menuLocation' }, { status: 400 });
    }
    if ('target' in data && data.target && !ALLOWED_TARGETS.includes(String(data.target))) {
      return NextResponse.json({ error: 'Invalid target' }, { status: 400 });
    }
    if ('status' in data && data.status && !ALLOWED_STATUS.includes(String(data.status))) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }
    if ('sortOrder' in data) {
      const n = Number(data.sortOrder);
      if (!Number.isFinite(n) || n < 0 || n > 10000) return NextResponse.json({ error: 'Invalid sortOrder' }, { status: 400 });
      data.sortOrder = Math.floor(n);
    }
    if ('parentId' in data && data.parentId) {
      const pid = String(data.parentId);
      if (pid === id) return NextResponse.json({ error: 'Circular reference' }, { status: 400 });
      const parent = await db.menuItem.findUnique({ where: { id: pid }, select: { id: true } });
      if (!parent) return NextResponse.json({ error: 'Parent not found' }, { status: 400 });
      // Prevent deep nesting
      const parentItem = await db.menuItem.findUnique({ where: { id: pid }, select: { parentId: true } });
      if (parentItem?.parentId) {
        const grandParent = await db.menuItem.findUnique({ where: { id: parentItem.parentId }, select: { parentId: true } });
        if (grandParent?.parentId) return NextResponse.json({ error: 'Max depth exceeded (3 levels)' }, { status: 400 });
      }
    }
    if ('roles' in data) {
      if (!Array.isArray(data.roles)) return NextResponse.json({ error: 'roles must be array' }, { status: 400 });
      if (!(data.roles as unknown[]).every((r) => typeof r === 'string')) return NextResponse.json({ error: 'roles must be string[]' }, { status: 400 });
      data.roles = JSON.stringify((data.roles as string[]).slice(0, 20));
    }
    if ('locale' in data && data.locale) {
      data.locale = String(data.locale).slice(0, 10);
    }

    const item = await db.menuItem.update({
      where: { id },
      data,
    });

    return NextResponse.json(item);
  } catch (error) {
    console.error('menus PUT error:', error);
    return NextResponse.json({ error: 'Failed to update menu item' }, { status: 500 });
  }
}

// DELETE — remove a menu item (recursive)
export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdmin(req);
    if ('error' in auth) return auth.error;
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    // Recursively collect all descendant ids
    const toDelete = new Set<string>([id]);
    const queue = [id];
    while (queue.length) {
      const cur = queue.shift()!;
      const children = await db.menuItem.findMany({ where: { parentId: cur }, select: { id: true } });
      for (const c of children) {
        if (!toDelete.has(c.id)) {
          toDelete.add(c.id);
          queue.push(c.id);
        }
      }
    }
    await db.menuItem.deleteMany({ where: { id: { in: Array.from(toDelete) } } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('menus DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete menu item' }, { status: 500 });
  }
}