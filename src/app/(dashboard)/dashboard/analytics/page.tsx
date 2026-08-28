'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from '@/i18n';
import { DashboardPageShell } from '@/components/dashboard/dashboard-page-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart3, Eye, Timer, TrendingUp, Users, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { fadeUpItem, easeOutExpo } from '@/lib/animations';

interface AnalyticsData {
  visitors: number;
  pageViews: number;
  bounceRate: number;
  avgSession: number;
  changeVisitors?: string;
  changePageViews?: string;
  changeBounce?: string;
  changeSession?: string;
}

function StatCard({
  icon: Icon,
  title,
  value,
  change,
  changeType,
  index,
}: {
  icon: React.ElementType;
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'up' | 'down';
  index: number;
}) {
  return (
    <motion.div {...fadeUpItem(index)}>
      <Card className="glass-card shadow-soft hover:shadow-elevated transition-shadow duration-300">
        <CardContent className="p-4 lg:p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{title}</p>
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

export default function AnalyticsDashboardPage() {
  const { t } = useTranslation();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/dashboard/analytics');
        if (!res.ok) throw new Error('Failed');
        const json = await res.json();
        setData(json.data ?? json);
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
      titleKey="analyticsTitle"
      descriptionKey="analyticsDesc"
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      empty={false}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Users}
          title={t('dashPages', 'visitors')}
          value={data?.visitors?.toLocaleString() ?? '—'}
          change={data?.changeVisitors ?? '+12.5%'}
          changeType="up"
          index={0}
        />
        <StatCard
          icon={Eye}
          title={t('dashPages', 'pageViews')}
          value={data?.pageViews?.toLocaleString() ?? '—'}
          change={data?.changePageViews ?? '+8.3%'}
          changeType="up"
          index={1}
        />
        <StatCard
          icon={TrendingUp}
          title={t('dashPages', 'bounceRate')}
          value={data?.bounceRate != null ? `${data.bounceRate}%` : '—'}
          change={data?.changeBounce ?? '-2.1%'}
          changeType="down"
          index={2}
        />
        <StatCard
          icon={Timer}
          title={t('dashPages', 'avgSession')}
          value={data?.avgSession != null ? `${data.avgSession}m` : '—'}
          change={data?.changeSession ?? '+5.0%'}
          changeType="up"
          index={3}
        />
      </div>

      <Card className="glass-card shadow-soft mt-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            {t('dashPages', 'analyticsTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 bg-gradient-to-t from-primary/10 to-transparent rounded-xl flex items-end justify-around px-4 pb-4">
            {[40, 65, 45, 80, 55, 70, 90, 60, 75, 85, 95, 70].map((h, i) => (
              <motion.div
                key={i}
                className="w-6 rounded-t bg-primary/60"
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                transition={{ duration: 0.6, delay: i * 0.05, ease: easeOutExpo }}
              />
            ))}
          </div>
          <div className="flex justify-around mt-2 text-xs text-muted-foreground">
            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>
        </CardContent>
      </Card>
    </DashboardPageShell>
  );
}