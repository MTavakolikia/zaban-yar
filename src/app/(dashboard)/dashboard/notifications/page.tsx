'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from '@/i18n';
import { DashboardPageShell } from '@/components/dashboard/dashboard-page-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Bell, CheckCheck, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { fadeUpItem } from '@/lib/animations';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  read: boolean;
  date: string;
}

const typeIcon: Record<string, string> = {
  info: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  warning: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
  success: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
  error: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
};

export default function NotificationsDashboardPage() {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/dashboard/notifications');
        if (!res.ok) throw new Error();
        const json = await res.json();
        setNotifications(Array.isArray(json) ? json : json.data ?? json.items ?? []);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filtered = notifications.filter((n) =>
    !search || JSON.stringify(n).toLowerCase().includes(search.toLowerCase()),
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <DashboardPageShell
      titleKey="notificationsTitle"
      descriptionKey="notificationsDesc"
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      empty={notifications.length === 0}
      emptyIcon={Bell}
      emptyTitleKey="noNotifications"
      emptyDescriptionKey="noNotificationsDesc"
      action={
        unreadCount > 0 && (
          <Button size="sm" variant="outline">
            <CheckCheck className="h-4 w-4 me-2" />
            {t('dashPages', 'markAllRead')}
          </Button>
        )
      }
    >
      <div className="relative max-w-sm">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t('common', 'search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="ps-9"
        />
      </div>

      <Card className="glass-card">
        <CardContent className="p-0 divide-y">
          {filtered.map((notif, i) => (
            <motion.div
              key={notif.id}
              {...fadeUpItem(i, { stagger: 0.04 })}
              className={cn(
                'flex items-start gap-3 p-4 hover:bg-muted/50 transition-colors',
                !notif.read && 'bg-primary/5',
              )}
            >
              <div className={cn('mt-0.5 h-8 w-8 rounded-full flex items-center justify-center shrink-0', typeIcon[notif.type] ?? 'bg-muted text-muted-foreground')}>
                <Bell className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className={cn('text-sm', !notif.read && 'font-semibold')}>{notif.title}</p>
                  <span className="text-xs text-muted-foreground shrink-0">{notif.date}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-0.5">{notif.message}</p>
              </div>
              {!notif.read && (
                <div className="mt-1.5 h-2 w-2 rounded-full bg-primary shrink-0" />
              )}
            </motion.div>
          ))}
        </CardContent>
      </Card>
    </DashboardPageShell>
  );
}