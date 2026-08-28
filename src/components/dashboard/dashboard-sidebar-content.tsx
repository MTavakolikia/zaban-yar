'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';
import { useAuth } from '@/stores';
import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard, User, Settings, Shield, Bell, Calendar, MessageSquare,
  BookOpen, CalendarCheck, GraduationCap, Users, Building2,
  FileText, FileEdit, FolderOpen, Image, MessageCircle, File, Menu,
  Palette, Search, BarChart3, FileBarChart, Receipt, CreditCard, Wallet,
  TicketPercent, UserPlus, UsersRound, ShieldCheck, Key, Server,
  ScrollText, Database, Plug, Mail, Brain, LifeBuoy, HelpCircle,
  ChevronDown,
} from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';

interface MenuItemDef {
  key: string;
  href: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

interface MenuGroupDef {
  labelKey: string;
  items: MenuItemDef[];
}

const menuGroups: MenuGroupDef[] = [
  {
    labelKey: 'menuGeneral',
    items: [
      { key: 'menuOverview', href: '/dashboard', icon: LayoutDashboard },
      { key: 'menuProfile', href: '/dashboard/profile', icon: User },
      { key: 'menuSettings', href: '/dashboard/settings', icon: Settings },
      { key: 'menuSecurity', href: '/dashboard/security', icon: Shield },
      { key: 'menuNotifications', href: '/dashboard/notifications', icon: Bell },
    ],
  },
  {
    labelKey: 'menuLearning',
    items: [
      { key: 'menuCalendar', href: '/dashboard/calendar', icon: Calendar },
      { key: 'menuMessages', href: '/dashboard/messages', icon: MessageSquare },
      { key: 'menuLessons', href: '/dashboard/lessons', icon: BookOpen },
      { key: 'menuBookings', href: '/dashboard/bookings', icon: CalendarCheck },
    ],
  },
  {
    labelKey: 'menuManagement',
    items: [
      { key: 'menuStudents', href: '/dashboard/students', icon: GraduationCap, adminOnly: true },
      { key: 'menuTutors', href: '/dashboard/tutors', icon: Users, adminOnly: true },
      { key: 'menuOrganizations', href: '/dashboard/organizations', icon: Building2, adminOnly: true },
    ],
  },
  {
    labelKey: 'menuContent',
    items: [
      { key: 'menuBlog', href: '/dashboard/blog', icon: FileText, adminOnly: true },
      { key: 'menuArticles', href: '/dashboard/articles', icon: FileEdit, adminOnly: true },
      { key: 'menuCategories', href: '/dashboard/categories', icon: FolderOpen, adminOnly: true },
      { key: 'menuMedia', href: '/dashboard/media', icon: Image, adminOnly: true },
      { key: 'menuComments', href: '/dashboard/comments', icon: MessageCircle, adminOnly: true },
      { key: 'menuPages', href: '/dashboard/pages', icon: File, adminOnly: true },
      { key: 'menuNavigation', href: '/dashboard/navigation', icon: Menu, adminOnly: true },
      { key: 'menuTheme', href: '/dashboard/theme', icon: Palette, adminOnly: true },
      { key: 'menuSeo', href: '/dashboard/seo', icon: Search, adminOnly: true },
    ],
  },
  {
    labelKey: 'menuFinance',
    items: [
      { key: 'menuAnalytics', href: '/dashboard/analytics', icon: BarChart3 },
      { key: 'menuReports', href: '/dashboard/reports', icon: FileBarChart, adminOnly: true },
      { key: 'menuInvoices', href: '/dashboard/invoices', icon: Receipt },
      { key: 'menuPayments', href: '/dashboard/payments', icon: CreditCard },
      { key: 'menuWallet', href: '/dashboard/wallet', icon: Wallet },
      { key: 'menuCoupons', href: '/dashboard/coupons', icon: TicketPercent, adminOnly: true },
      { key: 'menuReferrals', href: '/dashboard/referrals', icon: UserPlus },
    ],
  },
  {
    labelKey: 'menuAdmin',
    items: [
      { key: 'menuUsers', href: '/dashboard/users', icon: UsersRound, adminOnly: true },
      { key: 'menuRoles', href: '/dashboard/roles', icon: ShieldCheck, adminOnly: true },
      { key: 'menuPermissions', href: '/dashboard/permissions', icon: Key, adminOnly: true },
      { key: 'menuSystem', href: '/dashboard/system', icon: Server, adminOnly: true },
      { key: 'menuLogs', href: '/dashboard/logs', icon: ScrollText, adminOnly: true },
      { key: 'menuBackups', href: '/dashboard/backups', icon: Database, adminOnly: true },
      { key: 'menuIntegrations', href: '/dashboard/integrations', icon: Plug, adminOnly: true },
      { key: 'menuEmail', href: '/dashboard/email', icon: Mail, adminOnly: true },
      { key: 'menuAi', href: '/dashboard/ai', icon: Brain, adminOnly: true },
      { key: 'menuSupport', href: '/dashboard/support', icon: LifeBuoy },
      { key: 'menuHelp', href: '/dashboard/help', icon: HelpCircle, adminOnly: true },
    ],
  },
];

export function DashboardSidebarContent() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  return (
    <>
      {menuGroups.map((group) => {
        const visibleItems = group.items.filter(
          (item) => !item.adminOnly || isAdmin
        );
        if (visibleItems.length === 0) return null;

        return (
          <SidebarGroup key={group.labelKey}>
            <SidebarGroupLabel>{t('dashPages', group.labelKey)}</SidebarGroupLabel>
            <SidebarGroupContent>
              {visibleItems.map((item) => {
                const isActive =
                  item.href === '/dashboard'
                    ? pathname === '/dashboard'
                    : pathname.startsWith(item.href);
                return (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={t('dashPages', item.key)}
                    >
                      <Link href={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span>{t('dashPages', item.key)}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarGroupContent>
          </SidebarGroup>
        );
      })}
    </>
  );
}