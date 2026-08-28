'use client';

import { useState } from 'react';
import { useTranslation } from '@/i18n';
import { DashboardPageShell } from '@/components/dashboard/dashboard-page-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { UserPlus, Copy, Gift, Users, DollarSign, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface ReferralStats {
  referralCode: string;
  totalReferrals: number;
  totalEarnings: number;
  link: string;
}

interface Referral {
  id: string;
  name: string;
  email: string;
  date: string;
  status: 'active' | 'inactive';
  earnings: number;
}

const statusColor: Record<string, string> = {
  active: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  inactive: 'bg-muted text-muted-foreground',
};

export default function ReferralsDashboardPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);

  useState(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/dashboard/referrals');
        if (!res.ok) throw new Error();
        const json = await res.json();
        setStats(json.stats ?? json.data ?? null);
        setReferrals(json.referrals ?? json.items ?? []);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  });

  const handleCopy = () => {
    if (stats?.link) {
      navigator.clipboard.writeText(stats.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <DashboardPageShell
      titleKey="referralsTitle"
      descriptionKey="referralsDesc"
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      empty={false}
    >
      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="glass-card shadow-soft">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Gift className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t('dashPages', 'referralCode')}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-lg font-bold font-mono">{stats?.referralCode ?? '—'}</p>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleCopy}>
                  <Copy className="h-3 w-3" />
                </Button>
                {copied && <span className="text-xs text-emerald-500">Copied!</span>}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card shadow-soft">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t('dashPages', 'totalReferrals')}</p>
              <p className="text-lg font-bold">{stats?.totalReferrals ?? 0}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card shadow-soft">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t('dashPages', 'totalEarnings')}</p>
              <p className="text-lg font-bold">${stats?.totalEarnings?.toFixed(2) ?? '0.00'}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Share Link */}
      {stats?.link && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/50">
          <span className="text-sm text-muted-foreground flex-1 truncate font-mono">{stats.link}</span>
          <Button size="sm" variant="outline" onClick={handleCopy}>
            <Copy className="h-4 w-4 me-2" />
            {t('dashPages', 'copyLink')}
          </Button>
        </div>
      )}

      {/* Referrals List */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Referral List</CardTitle>
        </CardHeader>
        <CardContent>
          {referrals.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              {t('dashPages', 'noDataDesc')}
            </p>
          ) : (
            <div className="space-y-3">
              {referrals.map((ref) => (
                <div key={ref.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                      <UserPlus className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{ref.name}</p>
                      <p className="text-xs text-muted-foreground">{ref.email}</p>
                    </div>
                  </div>
                  <div className="text-end">
                    <p className="text-sm font-medium">${ref.earnings?.toFixed(2)}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium', statusColor[ref.status] ?? 'bg-muted text-muted-foreground')}>
                        {ref.status}
                      </span>
                      <span className="text-xs text-muted-foreground">{ref.date}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardPageShell>
  );
}