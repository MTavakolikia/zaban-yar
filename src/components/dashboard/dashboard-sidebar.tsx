'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton,
  SidebarHeader, SidebarFooter,
} from '@/components/ui/sidebar';
import {
  BarChart3, User, Settings, Shield, Bell, Calendar, MessageSquare, BookOpen, Users, DollarSign,
  FileText, Tag, Image, MessageCircle, Layout, Navigation, Palette, Search, TrendingUp,
  Receipt, Wallet, Gift, UserPlus, Lock, Server, FileDown, Plug, Mail, Bot, HeadphonesIcon, HelpCircle,
  ChevronDown
} from 'lucide-react';

const mainNav = [
  { title: 'Dashboard', url: '/dashboard', icon: BarChart3 },
  { title: 'Profile', url: '/dashboard/profile', icon: User },
  { title: 'Settings', url: '/dashboard/settings', icon: Settings },
  { title: 'Security', url: '/dashboard/security', icon: Shield },
  { title: 'Notifications', url: '/dashboard/notifications', icon: Bell },
];

const contentNav = [
  { title: 'Calendar', url: '/dashboard/calendar', icon: Calendar },
  { title: 'Messages', url: '/dashboard/messages', icon: MessageSquare },
  { title: 'Lessons', url: '/dashboard/lessons', icon: BookOpen },
  { title: 'Bookings', url: '/dashboard/bookings', icon: Calendar },
  { title: 'Wallet', url: '/dashboard/wallet', icon: Wallet },
];

const managementNav = [
  { title: 'Students', url: '/dashboard/students', icon: Users },
  { title: 'Tutors', url: '/dashboard/tutors', icon: Users },
  { title: 'Organizations', url: '/dashboard/organizations', icon: Users },
];

const cmsNav = [
  { title: 'Blog', url: '/dashboard/blog', icon: FileText },
  { title: 'Articles', url: '/dashboard/articles', icon: FileText },
  { title: 'Categories', url: '/dashboard/categories', icon: Tag },
  { title: 'Media', url: '/dashboard/media', icon: Image },
  { title: 'Comments', url: '/dashboard/comments', icon: MessageCircle },
  { title: 'Pages', url: '/dashboard/pages', icon: Layout },
  { title: 'Navigation', url: '/dashboard/navigation', icon: Navigation },
];

const appearanceNav = [
  { title: 'Theme', url: '/dashboard/theme', icon: Palette },
  { title: 'SEO', url: '/dashboard/seo', icon: Search },
];

const adminNav = [
  { title: 'Analytics', url: '/dashboard/analytics', icon: TrendingUp },
  { title: 'Reports', url: '/dashboard/reports', icon: FileText },
  { title: 'Invoices', url: '/dashboard/invoices', icon: Receipt },
  { title: 'Payments', url: '/dashboard/payments', icon: DollarSign },
  { title: 'Coupons', url: '/dashboard/coupons', icon: Gift },
  { title: 'Referrals', url: '/dashboard/referrals', icon: UserPlus },
];

const systemNav = [
  { title: 'Users', url: '/dashboard/users', icon: Users },
  { title: 'Roles', url: '/dashboard/roles', icon: Lock },
  { title: 'Permissions', url: '/dashboard/permissions', icon: Lock },
  { title: 'System', url: '/dashboard/system', icon: Server },
  { title: 'Audit Logs', url: '/dashboard/logs', icon: FileDown },
  { title: 'Backups', url: '/dashboard/backups', icon: FileDown },
  { title: 'Integrations', url: '/dashboard/integrations', icon: Plug },
  { title: 'Email', url: '/dashboard/email', icon: Mail },
  { title: 'AI Features', url: '/dashboard/ai', icon: Bot },
  { title: 'Support', url: '/dashboard/support', icon: HeadphonesIcon },
  { title: 'Help', url: '/dashboard/help', icon: HelpCircle },
];

function NavSection({ label, items }: { label: string; items: typeof mainNav }) {
  const pathname = usePathname();
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      {items.map((item) => {
        const isActive = pathname === item.url || pathname.startsWith(item.url + '/');
        return (
          <SidebarMenuButton key={item.url} asChild>
            <Link href={item.url} className={isActive ? 'bg-accent text-accent-foreground' : ''}>
              <item.icon className="w-4 h-4" />
              <span>{item.title}</span>
            </Link>
          </SidebarMenuButton>
        );
      })}
    </SidebarGroup>
  );
}

export function AppSidebar() {
  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuButton size="lg" asChild>
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold">Z</div>
              <span className="font-semibold">ZabanYar</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavSection label="Account" items={mainNav} />
        <NavSection label="Content" items={contentNav} />
        <NavSection label="Management" items={managementNav} />
        <NavSection label="CMS" items={cmsNav} />
        <NavSection label="Appearance" items={appearanceNav} />
        <NavSection label="Admin" items={adminNav} />
        <NavSection label="System" items={systemNav} />
      </SidebarContent>
    </Sidebar>
  );
}