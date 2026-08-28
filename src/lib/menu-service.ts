// ═══════════════════════════════════════════════════════════
// ZabanYar - Menu Service
// ═══════════════════════════════════════════════════════════
//
// Server-side helpers to fetch menu items from the database
// and build a nested tree structure, optionally filtering
// by role and visibility.
// ═══════════════════════════════════════════════════════════

import { db } from '@/lib/db';
import type { MenuItem } from '@prisma/client';

// ────────────────────────────────────────────────────────────
// Tree Builder
// ────────────────────────────────────────────────────────────

interface MenuTreeNode extends MenuItem {
  children: MenuTreeNode[];
}

/**
 * Build a nested tree from a flat list of menu items.
 * Items without a parent become root nodes.
 */
export function buildMenuTree(items: MenuItem[]): MenuTreeNode[] {
  const map = new Map<string, MenuTreeNode>();
  const roots: MenuTreeNode[] = [];

  // Create nodes
  for (const item of items) {
    map.set(item.id, { ...item, children: [] });
  }

  // Attach children to parents
  for (const item of items) {
    const node = map.get(item.id)!;
    if (item.parentId && map.has(item.parentId)) {
      map.get(item.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  // Sort each level by sortOrder
  const sortNodes = (nodes: MenuTreeNode[]): MenuTreeNode[] => {
    return nodes
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((node) => ({
        ...node,
        children: sortNodes(node.children),
      }));
  };

  return sortNodes(roots);
}

// ────────────────────────────────────────────────────────────
// Public API
// ────────────────────────────────────────────────────────────

/**
 * Get menu items for a given location, filtered by role.
 *
 * @param location - Menu location key (e.g. "main", "dashboard", "footer")
 * @param userRole - Optional role name to filter items. If omitted, returns
 *                   items that either have no role restriction or are public.
 * @returns Nested tree of menu items
 */
export async function getMenuByLocation(
  location: string,
  userRole?: string
): Promise<MenuTreeNode[]> {
  const items = await db.menuItem.findMany({
    where: {
      menuLocation: location,
      status: 'PUBLISHED',
      isVisible: true,
    },
    orderBy: { sortOrder: 'asc' },
  });

  // Filter by role if a role is provided
  const filtered = items.filter((item) => {
    if (!userRole) {
      // No role provided — only show items with empty roles (public)
      try {
        const roles: string[] = JSON.parse(item.roles);
        return roles.length === 0;
      } catch {
        return true;
      }
    }

    try {
      const roles: string[] = JSON.parse(item.roles);
      // If no roles are specified, item is visible to everyone
      if (roles.length === 0) return true;
      // Otherwise, check if userRole is in the allowed list
      return roles.includes(userRole);
    } catch {
      return true;
    }
  });

  return buildMenuTree(filtered);
}

/**
 * Get a flat (non-nested) list of menu items for a location.
 * Useful for rendering custom layouts that don't need tree structure.
 *
 * @param location - Menu location key
 * @returns Flat array of menu items sorted by sortOrder
 */
export async function getFlatMenu(location: string): Promise<MenuItem[]> {
  return db.menuItem.findMany({
    where: {
      menuLocation: location,
      status: 'PUBLISHED',
      isVisible: true,
    },
    orderBy: { sortOrder: 'asc' },
  });
}