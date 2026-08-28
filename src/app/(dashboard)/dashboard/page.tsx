'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/i18n';
import { DashboardPageShell } from '@/components/dashboard/dashboard-page-shell';
import {
  Users, BookOpen, DollarSign, TrendingUp, Clock, ArrowUpRight, ArrowDownRight,
  Activity,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { fadeUpItem } from '@/lib/animations';

interface DashboardStats {
  totalStudents: number;
  totalLessons: number;
  totalRevenue: number;
  activeUsers: number;
  newUsers: number;
  completionRate: number;
}

interface ActivityItem {
  id: string;
  text: string;
  time: string;
  type: 'user' | 'payment' | 'review' | 'lesson';
}

function StatCard({
  icon: Icon,
  titleKey,
  value,
  change,
  changeType,
  index,
}: {
  icon: React.ElementType;
  titleKey: string;
  value: string | number;
  change?: string;
  changeType?: 'up' | 'down';
  index: number;
}) {
  const { t } = useTranslation();
  return (
    <motion.div {...fadeUpItem(index)}>
      <Card className="glass-card shadow-soft hover:shadow-elevated transition-shadow duration-300">
        <CardContent className="p-4 lg:p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t('dashPages', titleKey)}</p>
              <p className="text-2xl font-bold tracking-tight">{value}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Icon className="h-5 w-5 text-primary" />
            </div>
          </div>
          {change && (
            <div className="mt-3 flex items-center gap-1 text-xs">
              {changeType === 'up' ? (
                <ArrowUpRight className="h-3 w-3 text-emerald-500" />
              ) : (
                <ArrowDownRight className="h-3 w-3 text-red-500" />
              )}
              <span className={cn(changeType === 'up' ? 'text-emerald-500' : 'text-red-500')}>
                {change}
              </span>
              <span className="text-muted-foreground ms-1">vs last month</span>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function DashboardHomePage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/dashboard/stats');
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setStats(data.stats ?? null);
        setActivities(data.activities ?? []);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <DashboardPageShell
      titleKey="overview"
      descriptionKey="quickStats"
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      empty={false}
    >
      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Users}
          titleKey="statTotalStudents"
          value={stats?.totalStudents ?? '—'}
          change="+12%"
          changeType="up"
          index={0}
        />
        <StatCard
          icon={BookOpen}
          titleKey="statTotalLessons"
          value={stats?.totalLessons ?? '—'}
          change="+8%"
          changeType="up"
          index={1}
        />
        <StatCard
          icon={DollarSign}
          titleKey="statRevenue"
          value={stats?.totalRevenue != null ? `$${stats.totalRevenue.toLocaleString()}` : '—'}
          change="+23%"
          changeType="up"
          index={2}
        />
        <StatCard
          icon={TrendingUp}
          titleKey="statActiveUsers"
          value={stats?.activeUsers ?? '—'}
          change="-2%"
          changeType="down"
          index={3}
        />
      </div>

      {/* Activity Feed + Quick Stats */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Activity */}
        <Card className="lg:col-span-2 glass-card shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              {t('dashPages', 'recentActivity')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <div className="flex-1 space-y-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : activities.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">
                {t('dashPages', 'noDataDesc')}
              </p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 rounded-lg p-2 hover:bg-muted/50 transition-colors"
                  >
                    <div className="mt-0.5 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Activity className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm leading-relaxed">{activity.text}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        <Clock className="h-3 w-3 inline me-1" />
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="glass-card shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              {t('dashPages', 'quickStats')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: t('dashPages', 'statNewUsers'), value: stats?.newUsers ?? 0, color: 'text-emerald-500' },
              { label: t('dashPages', 'statCompletionRate'), value: stats?.completionRate != null ? `${stats.completionRate}%` : '—', color: 'text-blue-500' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{item.label}</span>
                <span className={cn('text-lg font-bold', item.color)}>{item.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </DashboardPageShell>
  );
}