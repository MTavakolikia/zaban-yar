'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useNavigation } from '@/stores';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';
import { fadeUpItem } from '@/lib/animations';
import {
  Users, GraduationCap, DollarSign, Star, TrendingUp,
  BookOpen, BarChart3, ArrowUpRight, ArrowDownRight,
  Activity, Shield, Globe, Palette,
} from 'lucide-react';

export function AdminDashboardView() {
  const { t } = useTranslation();
  const { setView } = useNavigation();

  const overviewStats = [
    { key: 'totalRevenue', value: `${t('common', 'currencySymbol')}128,450`, change: '+12.5%', up: true, icon: DollarSign, color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' },
    { key: 'totalUsers', value: '12,847', change: '+8.2%', up: true, icon: Users, color: 'bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400' },
    { key: 'activeTutors', value: '548', change: '+5.1%', up: true, icon: GraduationCap, color: 'bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400' },
    { key: 'totalLessons', value: '85,230', change: '+15.3%', up: true, icon: BookOpen, color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' },
    { key: 'avgRating', value: '4.87', change: '+0.02', up: true, icon: Star, color: 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400' },
    { key: 'completionRate', value: '92.4%', change: '+2.1%', up: true, icon: TrendingUp, color: 'bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400' },
  ];

  const recentActivity = useMemo(() => [
    { type: 'new_user', text: t('adminData', 'activityNewUser'), time: t('adminData', 'time5MinAgo'), color: 'bg-sky-500' },
    { type: 'new_tutor', text: t('adminData', 'activityNewTutor'), time: t('adminData', 'time12MinAgo'), color: 'bg-violet-500' },
    { type: 'payment', text: t('adminData', 'activityPayment'), time: t('adminData', 'time30MinAgo'), color: 'bg-emerald-500' },
    { type: 'review', text: t('adminData', 'activityReview'), time: t('adminData', 'time1HourAgo'), color: 'bg-amber-500' },
    { type: 'lesson', text: t('adminData', 'activityLesson'), time: t('adminData', 'time2HoursAgo'), color: 'bg-teal-500' },
  ], [t]);

  const topLanguages = useMemo(() => [
    { name: t('adminData', 'langEnglish'), flag: '🇬🇧', students: 5240, growth: 12 },
    { name: t('adminData', 'langArabic'), flag: '🇸🇦', students: 3120, growth: 18 },
    { name: t('adminData', 'langFrench'), flag: '🇫🇷', students: 2180, growth: 8 },
    { name: t('adminData', 'langSpanish'), flag: '🇪🇸', students: 1960, growth: 22 },
    { name: t('adminData', 'langGerman'), flag: '🇩🇪', students: 1340, growth: 15 },
  ], [t]);

  const monthKeys = ['monthFarvardin', 'monthOrdibehesht', 'monthKhordad', 'monthTir', 'monthMordad', 'monthShahrivar'] as const;

  const navItems = useMemo(() => [
    { label: t('admin', 'users'), icon: Users, count: '12,847', view: 'admin-dashboard' as const },
    { label: t('admin', 'tutors'), icon: GraduationCap, count: '548', view: 'admin-dashboard' as const },
    { label: t('admin', 'transactions'), icon: DollarSign, count: '3,421', view: 'admin-dashboard' as const },
    { label: t('admin', 'content'), icon: Globe, count: '89', view: 'admin-dashboard' as const },
    { label: t('admin', 'support'), icon: Shield, count: '23', view: 'admin-dashboard' as const },
    { label: t('admin', 'settings'), icon: Activity, count: null, view: 'admin-dashboard' as const },
    { label: t('designSystem', 'title'), icon: Palette, count: null, view: 'designSystem' as const },
  ], [t]);

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold">{t('admin', 'title')}</h1>
          <p className="text-muted-foreground mt-1">{t('admin', 'overview')}</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          {overviewStats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.key}
                {...fadeUpItem(i)}
              >
                <Card className="p-4 border-0 shadow-premium">
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-3", stat.color)}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="text-xl font-bold">{stat.value}</div>
                  <div className="flex items-center gap-1 mt-1">
                    {stat.up ? (
                      <ArrowUpRight className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3 text-red-500" />
                    )}
                    <span className={cn("text-xs font-medium", stat.up ? "text-emerald-500" : "text-red-500")}>
                      {stat.change}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{t('admin', stat.key)}</p>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Revenue Chart Placeholder */}
            <motion.div {...fadeUpItem(6)}>
              <Card className="p-6 border-0 shadow-premium">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    {t('ui', 'revenueLast6Months')}
                  </h2>
                </div>
                <div className="flex items-end gap-3 h-48">
                  {[65, 78, 52, 90, 85, 95].map((h, i) => (
                    <motion.div
                      key={i}
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{ delay: 0.3 + i * 0.08, duration: 0.5 }}
                      className="flex-1 rounded-t-lg bg-primary/20 hover:bg-primary/30 transition-colors relative group"
                    >
                      <div className="absolute -top-8 start-1/2 -translate-x-1/2 bg-foreground text-background text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {t('common', 'currencySymbol')}{(h * 500).toLocaleString()}
                      </div>
                    </motion.div>
                  ))}
                </div>
                <div className="flex justify-between mt-3 text-xs text-muted-foreground">
                  {monthKeys.map((key) => (
                    <span key={key}>{t('ui', key)}</span>
                  ))}
                </div>
              </Card>
            </motion.div>

            {/* Top Languages */}
            <motion.div {...fadeUpItem(7)}>
              <Card className="p-6 border-0 shadow-premium">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Globe className="h-5 w-5 text-primary" />
                  {t('ui', 'popularLanguages')}
                </h2>
                <div className="space-y-3">
                  {topLanguages.map((lang, i) => (
                    <div key={lang.name} className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/50 transition-colors" role="listitem">
                      <span className="text-lg">{lang.flag}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium">{lang.name}</span>
                          <span className="text-sm text-muted-foreground">{lang.students.toLocaleString()} {t('hero', 'stats.students')}</span>
                        </div>
                        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(lang.students / topLanguages[0].students) * 100}%` }}
                            transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
                            className="h-full bg-primary rounded-full"
                          />
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-xs shrink-0">
                        +{lang.growth}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Nav */}
            <motion.div {...fadeUpItem(8)}>
              <Card className="p-6 border-0 shadow-premium">
                <h3 className="font-bold mb-4">{t('admin', 'overview')}</h3>
                <div className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        onClick={() => setView(item.view)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors text-start"
                      >
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm flex-1">{item.label}</span>
                        {item.count && (
                          <Badge variant="secondary" className="text-xs">{item.count}</Badge>
                        )}
                      </button>
                    );
                  })}
                </div>
              </Card>
            </motion.div>

            {/* Recent Activity */}
            <motion.div {...fadeUpItem(9)}>
              <Card className="p-6 border-0 shadow-premium">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  {t('dashboard', 'recentActivity')}
                </h3>
                <div className="space-y-4">
                  {recentActivity.map((act, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className={cn("w-2 h-2 rounded-full shrink-0 mt-2", act.color)} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs leading-relaxed">{act.text}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{act.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}