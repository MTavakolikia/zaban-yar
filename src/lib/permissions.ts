// ZabanYar RBAC Permission Constants
// All permission keys organized by module

export const PERMISSIONS = {
  // Dashboard
  'dashboard.view': 'View dashboard',
  'dashboard.edit': 'Edit dashboard layout',

  // Students
  'students.view': 'View students',
  'students.create': 'Create student',
  'students.edit': 'Edit student',
  'students.delete': 'Delete student',

  // Tutors
  'tutors.view': 'View tutors',
  'tutors.create': 'Create tutor',
  'tutors.edit': 'Edit tutor',
  'tutors.delete': 'Delete tutor',
  'tutors.approve': 'Approve tutor',
  'tutors.verify': 'Verify tutor',

  // Lessons
  'lessons.view': 'View lessons',
  'lessons.create': 'Create lesson',
  'lessons.edit': 'Edit lesson',
  'lessons.cancel': 'Cancel lesson',
  'lessons.complete': 'Complete lesson',

  // Bookings
  'bookings.view': 'View bookings',
  'bookings.create': 'Create booking',
  'bookings.edit': 'Edit booking',
  'bookings.cancel': 'Cancel booking',
  'bookings.delete': 'Delete booking',

  // Blog
  'blog.view': 'View blog',
  'blog.create': 'Create post',
  'blog.edit': 'Edit post',
  'blog.delete': 'Delete post',
  'blog.publish': 'Publish post',

  // Categories
  'categories.view': 'View categories',
  'categories.create': 'Create category',
  'categories.edit': 'Edit category',
  'categories.delete': 'Delete category',

  // Media
  'media.view': 'View media',
  'media.upload': 'Upload media',
  'media.delete': 'Delete media',

  // Comments
  'comments.view': 'View comments',
  'comments.moderate': 'Moderate comments',
  'comments.delete': 'Delete comments',

  // Pages
  'pages.view': 'View pages',
  'pages.create': 'Create page',
  'pages.edit': 'Edit page',
  'pages.delete': 'Delete page',

  // Navigation
  'navigation.view': 'View menus',
  'navigation.create': 'Create menu item',
  'navigation.edit': 'Edit menu item',
  'navigation.delete': 'Delete menu item',
  'navigation.reorder': 'Reorder menus',

  // Theme
  'theme.view': 'View theme',
  'theme.edit': 'Edit theme',

  // SEO
  'seo.view': 'View SEO settings',
  'seo.edit': 'Edit SEO settings',

  // Analytics
  'analytics.view': 'View analytics',
  'analytics.export': 'Export analytics',

  // Reports
  'reports.view': 'View reports',
  'reports.generate': 'Generate reports',
  'reports.export': 'Export reports',

  // Invoices
  'invoices.view': 'View invoices',
  'invoices.create': 'Create invoice',
  'invoices.delete': 'Delete invoice',

  // Payments
  'payments.view': 'View payments',
  'payments.refund': 'Process refund',

  // Wallet
  'wallet.view': 'View wallet',
  'wallet.withdraw': 'Withdraw funds',

  // Coupons
  'coupons.view': 'View coupons',
  'coupons.create': 'Create coupon',
  'coupons.edit': 'Edit coupon',
  'coupons.delete': 'Delete coupon',

  // Referrals
  'referrals.view': 'View referrals',
  'referrals.manage': 'Manage referrals',

  // Users (admin)
  'users.view': 'View users',
  'users.create': 'Create user',
  'users.edit': 'Edit user',
  'users.delete': 'Delete user',
  'users.activate': 'Activate user',
  'users.deactivate': 'Deactivate user',

  // Roles
  'roles.view': 'View roles',
  'roles.create': 'Create role',
  'roles.edit': 'Edit role',
  'roles.delete': 'Delete role',

  // Permissions
  'permissions.view': 'View permissions',
  'permissions.edit': 'Edit permissions',

  // System
  'system.view': 'View system settings',
  'system.edit': 'Edit system settings',
  'system.maintenance': 'Enable maintenance mode',

  // Logs
  'logs.view': 'View audit logs',
  'logs.export': 'Export logs',

  // Backups
  'backups.view': 'View backups',
  'backups.create': 'Create backup',
  'backups.restore': 'Restore backup',
  'backups.delete': 'Delete backup',

  // Integrations
  'integrations.view': 'View integrations',
  'integrations.edit': 'Edit integrations',

  // Email
  'email.view': 'View email templates',
  'email.edit': 'Edit email templates',

  // AI
  'ai.view': 'View AI settings',
  'ai.edit': 'Edit AI settings',

  // Support
  'support.view': 'View support tickets',
  'support.respond': 'Respond to tickets',
  'support.close': 'Close tickets',
} as const;

export type PermissionKey = keyof typeof PERMISSIONS;

// Role default permissions
export const ROLE_PERMISSIONS: Record<string, PermissionKey[]> = {
  'super-admin': Object.keys(PERMISSIONS) as PermissionKey[],
  admin: Object.keys(PERMISSIONS).filter(k => !k.startsWith('system.') && !k.startsWith('backups.')) as PermissionKey[],
  tutor: [
    'dashboard.view', 'profile.edit', 'settings.edit', 'security.view',
    'calendar.view', 'messages.view', 'lessons.view', 'lessons.complete',
    'bookings.view', 'bookings.create', 'bookings.cancel',
    'students.view', 'notifications.view', 'wallet.view',
    'media.view', 'media.upload',
  ] as PermissionKey[],
  student: [
    'dashboard.view', 'profile.edit', 'settings.edit', 'security.view',
    'calendar.view', 'messages.view', 'lessons.view',
    'bookings.view', 'bookings.create', 'bookings.cancel',
    'notifications.view', 'wallet.view', 'wallet.withdraw',
    'coupons.view',
  ] as PermissionKey[],
};

export function hasPermission(userPermissions: string[], permission: PermissionKey): boolean {
  return userPermissions.includes(permission);
}

export function getAccessibleRoutes(userPermissions: string[]): string[] {
  const routes: string[] = ['/dashboard'];
  if (hasPermission(userPermissions, 'students.view')) routes.push('/dashboard/students');
  if (hasPermission(userPermissions, 'tutors.view')) routes.push('/dashboard/tutors');
  if (hasPermission(userPermissions, 'lessons.view')) routes.push('/dashboard/lessons');
  if (hasPermission(userPermissions, 'bookings.view')) routes.push('/dashboard/bookings');
  if (hasPermission(userPermissions, 'blog.view')) { routes.push('/dashboard/blog'); routes.push('/dashboard/articles'); }
  if (hasPermission(userPermissions, 'categories.view')) routes.push('/dashboard/categories');
  if (hasPermission(userPermissions, 'users.view')) routes.push('/dashboard/users');
  if (hasPermission(userPermissions, 'roles.view')) { routes.push('/dashboard/roles'); routes.push('/dashboard/permissions'); }
  if (hasPermission(userPermissions, 'analytics.view')) routes.push('/dashboard/analytics');
  if (hasPermission(userPermissions, 'support.view')) routes.push('/dashboard/support');
  if (hasPermission(userPermissions, 'system.view')) { routes.push('/dashboard/system'); routes.push('/dashboard/logs'); }
  return routes;
}