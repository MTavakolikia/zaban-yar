'use client';

import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  animate,
} from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip';
import { useNavigation, useAuth, useLocaleStore } from '@/stores';
import type { AppView } from '@/stores';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';
import {
  Flame,
  Star,
  CheckCircle2,
  Clock,
  Calendar,
  BookOpen,
  Brain,
  TrendingUp,
  Video,
  Sparkles,
  ChevronRight,
  Users,
  Lock,
  Search,
  Command,
  Bell,
  Settings,
  LogOut,
  Zap,
  Target,
  LayoutDashboard,
  ArrowUpRight,
  Play,
  BarChart3,
  Trophy,
  MessageSquare,
  ChevronLeft,
  PanelLeftClose,
  PanelLeft,
  Home,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { LucideIcon } from 'lucide-react';

// ═══════════════════════════════════════════════════════════════════
import {
  fadeUpItem,
  springSnappy,
  springGentle,
  springBouncy,
  staggerContainerAnimate,
  staggerItemAnimate,
  staggerSpringItem,
  easeOutExpo,
} from '@/lib/animations';

// ─── Animated Count-Up using useMotionValue ─────────────────────
function useCountUp(target: number, duration = 1400) {
  const count = useMotionValue(0);
  const rounded = useMotionValue(0);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(count, target, {
      duration,
      ease: easeOutExpo,
      onUpdate(value) {
        rounded.set(Math.round(value));
      },
    });
    const unsubscribe = rounded.on('change', (v) => setDisplay(v));
    return () => {
      controls.stop();
      unsubscribe();
    };
  }, [target, duration, count, rounded]);

  return display;
}

// ─── Haptic Feedback (mobile) ───────────────────────────────────
function triggerHaptic() {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(8);
  }
}

/* ═══════════════════════════════════════════════════════════════════
   Command Palette — Cmd+K / Ctrl+K
   ═══════════════════════════════════════════════════════════════════ */

function CommandPalette() {
  const { t } = useTranslation();
  const { setView } = useNavigation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const queryRef = useRef('');
  const inputRef = useRef<HTMLInputElement>(null);

  const commands = useMemo(
    () => [
      { icon: Search, label: t('nav', 'tutors'), view: 'marketplace' as AppView, shortcut: '1' },
      { icon: LayoutDashboard, label: t('nav', 'dashboard'), view: 'student-dashboard' as AppView, shortcut: '2' },
      { icon: Calendar, label: t('dashboard', 'upcomingLessons'), view: 'student-dashboard' as AppView, shortcut: '3' },
      { icon: Trophy, label: t('dashboard', 'achievements'), view: 'student-dashboard' as AppView, shortcut: '4' },
      { icon: BookOpen, label: t('dashboard', 'vocabulary'), view: 'student-dashboard' as AppView, shortcut: '5' },
      { icon: Star, label: t('nav', 'favorites'), view: 'marketplace' as AppView, shortcut: '6' },
      { icon: Settings, label: t('nav', 'settings'), view: 'landing' as AppView, shortcut: ',' },
      { icon: LogOut, label: t('nav', 'logout'), view: 'landing' as AppView, shortcut: 'Q' },
    ],
    [t],
  );

  const filtered = useMemo(() => {
    if (!query.trim()) return commands;
    return commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));
  }, [commands, query]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((prev) => {
          if (!prev) queryRef.current = '';
          return !prev;
        });
      }
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery(queryRef.current);
      setTimeout(() => inputRef.current?.focus(), 100);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleSelect = useCallback(
    (view: AppView) => {
      setOpen(false);
      triggerHaptic();
      setTimeout(() => setView(view), 150);
    },
    [setView],
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-[4px]"
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ ...springSnappy, duration: 0.2 }}
            className="absolute inset-x-0 top-[12%] mx-auto w-full max-w-lg px-4"
          >
            <div className="glass-strong rounded-2xl border border-border/30 overflow-hidden shadow-float">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-border/20">
                <Command className="h-5 w-5 text-muted-foreground/50 shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('ui', 'search') || 'Search...'}
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/40 outline-none"
                  dir="auto"
                />
                <kbd className="hidden sm:flex items-center gap-0.5 h-6 px-1.5 rounded-lg bg-muted/60 border border-border/40 text-[10px] font-medium text-muted-foreground/60">
                  ESC
                </kbd>
              </div>
              <div className="max-h-72 overflow-y-auto scrollbar-smooth p-2">
                {filtered.map((cmd, i) => {
                  const Icon = cmd.icon;
                  return (
                    <motion.button
                      key={cmd.label}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ ...springGentle, delay: i * 0.03 }}
                      onClick={() => handleSelect(cmd.view)}
                      className={cn(
                        'flex items-center gap-3 w-full px-3 py-2.5 rounded-xl',
                        'text-start text-sm text-foreground',
                        'hover:bg-accent/50 active:bg-accent active:scale-[0.98]',
                        'transition-all duration-150',
                        'touch-target outline-none',
                      )}
                    >
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <span className="flex-1 font-medium">{cmd.label}</span>
                      <kbd className="hidden sm:flex h-5 min-w-5 items-center justify-center rounded-md bg-muted/50 border border-border/30 text-[9px] font-mono text-muted-foreground/50 px-1">
                        {cmd.shortcut}
                      </kbd>
                    </motion.button>
                  );
                })}
                {filtered.length === 0 && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center text-sm text-muted-foreground/50 py-8"
                  >
                    {t('common', 'noResults')}
                  </motion.p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   Activity Timeline — Real-time activity feed with staggered animation
   ═══════════════════════════════════════════════════════════════════ */

interface ActivityItem {
  id: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  title: string;
  time: string;
}

function ActivityTimeline({ activities }: { activities: ActivityItem[] }) {
  return (
    <div className="relative space-y-0">
      {/* Vertical line */}
      <div className="absolute start-[19px] top-3 bottom-3 w-px bg-gradient-to-b from-border/50 via-border/30 to-transparent" aria-hidden="true" />

      {activities.map((activity, i) => {
        const Icon = activity.icon;
        return (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -16, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ ...springSnappy, delay: 0.4 + i * 0.07 }}
            className="relative flex items-start gap-3 py-3 group"
          >
            <div
              className={cn(
                'relative z-10 flex size-[38px] shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110',
                activity.iconBg,
              )}
            >
              <Icon className={cn('h-4 w-4', activity.iconColor)} />
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <p className="text-sm font-medium text-foreground/90 truncate">{activity.title}</p>
              <p className="text-xs text-muted-foreground/60 mt-0.5">{activity.time}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   Notification Center — Glass dropdown panel
   ═══════════════════════════════════════════════════════════════════ */

function NotificationCenter() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const notifications = [
    { id: '1', title: t('dashboard', 'bookLesson') + ' - Sara', time: '2h', unread: true },
    { id: '2', title: t('dashboard', 'achievements'), time: '5h', unread: true },
    { id: '3', title: t('ui', 'trending'), time: '1d', unread: false },
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative flex items-center justify-center h-9 w-9 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-all duration-200 touch-target outline-none focus-ring"
        aria-label={t('nav', 'messages')}
      >
        <Bell className="h-[16px] w-[16px]" />
        {notifications.some((n) => n.unread) && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={springBouncy}
            className="absolute top-1.5 end-1.5 h-2 w-2 rounded-full bg-primary shadow-glow"
          />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -6 }}
              transition={{ ...springSnappy, duration: 0.18 }}
              className="absolute end-0 top-full mt-2 z-50 w-80 glass-strong rounded-2xl border border-border/30 shadow-float overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-border/20">
                <h3 className="text-sm font-semibold">{t('nav', 'messages')}</h3>
              </div>
              <div className="max-h-64 overflow-y-auto scrollbar-smooth">
                {notifications.map((n) => (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...springGentle }}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3',
                      'hover:bg-accent/30 active:bg-accent/50 transition-colors duration-150',
                      'border-b border-border/10 last:border-0',
                      n.unread && 'bg-primary/[0.03]',
                    )}
                  >
                    <div
                      className={cn(
                        'h-2 w-2 shrink-0 rounded-full',
                        n.unread ? 'bg-primary shadow-glow' : 'bg-transparent',
                      )}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{n.title}</p>
                      <p className="text-[11px] text-muted-foreground/50">{n.time}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   Sidebar — Desktop only, collapsible, glass, animated
   ═══════════════════════════════════════════════════════════════════ */

interface SidebarItem {
  key: string;
  icon: LucideIcon;
  label: string;
  view?: AppView;
  badge?: string;
}

function DashboardSidebar({
  collapsed,
  setCollapsed,
  activeKey,
  onNavigate,
  items,
}: {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  activeKey: string;
  onNavigate: (view: AppView) => void;
  items: SidebarItem[];
}) {
  const { t } = useTranslation();
  return (
    <motion.aside
      layout
      transition={springSnappy}
      className={cn(
        'hidden lg:flex flex-col h-full sticky top-0 pt-2',
        collapsed ? 'w-[72px]' : 'w-[260px]',
      )}
    >
      <div
        className={cn(
          'flex flex-col h-full rounded-2xl border border-border/30 overflow-hidden',
          'glass-strong shadow-soft',
        )}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-border/20">
          {!collapsed && (
            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-sm font-bold tracking-tight text-foreground"
            >
              {t('nav', 'dashboard')}
            </motion.h2>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              'flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground',
              'hover:bg-accent/50 transition-all duration-200 touch-target outline-none',
              collapsed ? 'w-full' : 'w-9 h-9',
            )}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeft className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 py-3 px-3 space-y-1 overflow-y-auto scrollbar-smooth" role="navigation">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeKey === item.key;
            return (
              <motion.button
                key={item.key}
                onClick={() => {
                  triggerHaptic();
                  if (item.view) onNavigate(item.view);
                }}
                whileTap={{ scale: 0.97 }}
                className={cn(
                  'relative flex items-center gap-3 w-full rounded-xl text-start transition-colors duration-200',
                  'touch-target outline-none',
                  collapsed ? 'justify-center px-0 py-3' : 'px-3 py-2.5',
                  isActive
                    ? 'text-foreground font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent/40',
                )}
              >
                {/* Active indicator with layoutId for smooth animation */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    transition={springSnappy}
                    className="absolute inset-0 rounded-xl bg-primary/10 border border-primary/20"
                    style={{ zIndex: -1 }}
                  />
                )}
                <Icon className={cn('h-[18px] w-[18px] shrink-0', isActive && 'text-primary')} />
                {!collapsed && (
                  <span className="flex-1 text-sm truncate">{item.label}</span>
                )}
                {!collapsed && item.badge && (
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-5">
                    {item.badge}
                  </Badge>
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="px-3 py-3 border-t border-border/20">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => onNavigate('landing')}
            className={cn(
              'flex items-center gap-3 w-full rounded-xl text-start text-muted-foreground hover:text-foreground',
              'hover:bg-accent/40 transition-colors duration-200 touch-target outline-none',
              collapsed ? 'justify-center px-0 py-3' : 'px-3 py-2.5',
            )}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span className="text-sm">{t('nav', 'logout')}</span>}
          </motion.button>
        </div>
      </div>
    </motion.aside>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   KPI Card — Glass morphism, animated count-up, gradient accent
   ═══════════════════════════════════════════════════════════════════ */

function KpiCard({
  kpi,
  index,
  t,
}: {
  kpi: { key: string; icon: LucideIcon; value: number; iconBg: string; iconColor: string; gradient: string };
  index: number;
  t: ReturnType<typeof useTranslation>['t'];
}) {
  const display = useCountUp(kpi.value);
  const Icon = kpi.icon;

  return (
    <motion.div
      variants={staggerItemAnimate}
      whileHover={{ y: -2, transition: { ...springGentle } }}
      className="h-full"
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              'glass-card relative h-full overflow-hidden group/kpi cursor-default',
              'hover:border-primary/30',
            )}
            role="status"
            aria-label={`${t('dashboard', kpi.key)}: ${kpi.value}`}
          >
            {/* Subtle gradient accent on hover */}
            <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-500 group-hover/kpi:opacity-100">
              <div className={cn('absolute inset-0 rounded-2xl opacity-40', kpi.gradient)} />
            </div>

            <div className="relative flex flex-col">
              <div
                className={cn(
                  'mb-3 flex size-10 items-center justify-center rounded-xl transition-transform duration-300 group-hover/kpi:scale-110',
                  kpi.iconBg,
                )}
              >
                <Icon className={cn('size-5', kpi.iconColor)} />
              </div>
              <span className="text-3xl font-bold tracking-tight tabular-nums lg:text-4xl text-primary-gradient">
                {display.toLocaleString('en-US')}
              </span>
              <p className="mt-1.5 text-xs font-medium text-muted-foreground/70">
                {t('dashboard', kpi.key)}
              </p>
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>
            {t('dashboard', kpi.key)}: {kpi.value.toLocaleString('en-US')}
          </p>
        </TooltipContent>
      </Tooltip>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   Lesson Card — Glass, hover-lift, RTL-aware
   ═══════════════════════════════════════════════════════════════════ */

function LessonCard({
  lesson,
  index,
  t,
  onNavigate,
}: {
  lesson: { tutor: string; lang: string; date: string; time: string; duration: number; color: string };
  index: number;
  t: ReturnType<typeof useTranslation>['t'];
  onNavigate: () => void;
}) {
  const initial = lesson.tutor
    .split(' ')
    .map((w) => w.charAt(0))
    .join('')
    .slice(0, 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...springSnappy, delay: 0.3 + index * 0.08 }}
    >
      <Card
        className={cn(
          'group glass-card cursor-pointer p-4 hover-lift',
          'hover:border-primary/30',
        )}
        onClick={() => {
          triggerHaptic();
          onNavigate();
        }}
        tabIndex={0}
        role="button"
        aria-label={`${t('profile', 'bookLesson')} - ${lesson.tutor}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onNavigate();
          }
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-soft',
              lesson.color,
            )}
          >
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{lesson.tutor}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>{lesson.lang}</span>
              <span className="text-border">·</span>
              <span>{lesson.date}</span>
              <span className="text-border">·</span>
              <span>{lesson.time}</span>
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            <Badge variant="outline" className="text-[10px] font-normal tabular-nums">
              {lesson.duration} {t('common', 'minutes')}
            </Badge>
            <Button
              size="sm"
              className={cn(
                'h-9 gap-1.5 rounded-xl px-4 text-xs font-medium',
                'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground',
                'shadow-soft opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-300',
              )}
            >
              <Video className="size-3" />
              {t('dashboard', 'bookLesson')}
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   Achievement Card — Glass with gradient border, animated unlock
   ═══════════════════════════════════════════════════════════════════ */

function AchievementCard({
  achievement,
  index,
  t,
}: {
  achievement: { name: string; icon: string; xp: number; unlocked: boolean };
  index: number;
  t: ReturnType<typeof useTranslation>['t'];
}) {
  return (
    <motion.div
      key={achievement.name}
      role="listitem"
      initial={{ opacity: 0, scale: 0.7, rotateY: -15 }}
      animate={{
        opacity: achievement.unlocked ? 1 : 0.4,
        scale: 1,
        rotateY: 0,
      }}
      transition={{ ...springBouncy, delay: 0.6 + index * 0.1 }}
      whileHover={{ scale: 1.05, transition: springGentle }}
      className={cn(
        'group relative flex w-32 shrink-0 flex-col items-center gap-3 rounded-2xl p-4 text-center transition-all duration-300',
        achievement.unlocked
          ? 'glass-card border-amber-300/30 hover:border-amber-400/50 dark:border-amber-500/20 dark:hover:border-amber-400/40'
          : 'glass-card opacity-50 grayscale',
      )}
    >
      {/* Gradient border glow for unlocked */}
      {achievement.unlocked && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 + index * 0.1, duration: 0.6 }}
          className="absolute -inset-px rounded-2xl bg-gradient-to-br from-amber-400/20 via-transparent to-amber-400/10 pointer-events-none"
        />
      )}

      <div
        className={cn(
          'relative flex size-14 items-center justify-center rounded-full text-2xl transition-transform duration-300 group-hover:scale-110',
          achievement.unlocked
            ? 'bg-gradient-to-br from-amber-100 to-amber-200 shadow-soft dark:from-amber-900/40 dark:to-amber-800/30'
            : 'bg-muted',
        )}
      >
        {achievement.unlocked && (
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ ...springBouncy, delay: 0.9 + index * 0.1 }}
          >
            {achievement.icon}
          </motion.div>
        )}
        {!achievement.unlocked && (
          <Lock className="h-5 w-5 text-muted-foreground/40" />
        )}
      </div>
      <div className="relative w-full">
        <p className="truncate text-xs font-medium">{achievement.name}</p>
        <p className="mt-0.5 text-[10px] tabular-nums text-muted-foreground">+{achievement.xp} XP</p>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   Main Dashboard Component
   ═══════════════════════════════════════════════════════════════════ */

export function StudentDashboardView() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { setView } = useNavigation();
  const { direction } = useLocaleStore();
  const isRtl = direction === 'rtl';

  // ── Sidebar state ──
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');

  // ── i18n day names ──
  const weekDays = [
    'daySaturday',
    'daySunday',
    'dayMonday',
    'dayTuesday',
    'dayWednesday',
    'dayThursday',
    'dayFriday',
  ].map((d) => t('ui', d));

  const studyData = useMemo(
    () => [
      { day: weekDays[0], hours: 1.5 },
      { day: weekDays[1], hours: 2 },
      { day: weekDays[2], hours: 0.5 },
      { day: weekDays[3], hours: 1 },
      { day: weekDays[4], hours: 1.5 },
      { day: weekDays[5], hours: 2.5 },
      { day: weekDays[6], hours: 0 },
    ],
    [weekDays],
  );

  const achievements = useMemo(
    () => [
      { name: t('ui', 'achievementFirstLesson'), icon: '🎓', xp: 50, unlocked: true },
      { name: t('ui', 'achievementStarter'), icon: '⭐', xp: 100, unlocked: true },
      { name: t('ui', 'achievement5Days'), icon: '🔥', xp: 100, unlocked: true },
      { name: t('ui', 'achievementPro'), icon: '🏆', xp: 500, unlocked: false },
      { name: t('ui', 'achievement30Days'), icon: '💪', xp: 500, unlocked: false },
    ],
    [t],
  );

  const upcomingLessons = useMemo(
    () => [
      {
        tutor: t('dashboardData', 'tutorSara'),
        lang: 'English',
        date: 'Jul 15',
        time: '18:00',
        duration: 60,
        color: 'bg-teal-500',
      },
      {
        tutor: t('dashboardData', 'tutorNazanin'),
        lang: 'Spanish',
        date: 'Jul 17',
        time: '20:00',
        duration: 45,
        color: 'bg-amber-500',
      },
      {
        tutor: t('dashboardData', 'tutorFateme'),
        lang: 'Arabic',
        date: 'Jul 19',
        time: '16:00',
        duration: 60,
        color: 'bg-rose-500',
      },
    ],
    [t],
  );

  const activities = useMemo<ActivityItem[]>(
    () => [
      {
        id: '1',
        icon: CheckCircle2,
        iconBg: 'bg-emerald-500/15 dark:bg-emerald-400/20',
        iconColor: 'text-emerald-600 dark:text-emerald-400',
        title:
          t('dashboardData', 'tutorSara') + ' - ' + t('common', 'minutes'),
        time: '2h ' + (t('common', 'ago') || 'ago'),
      },
      {
        id: '2',
        icon: Trophy,
        iconBg: 'bg-amber-500/15 dark:bg-amber-400/20',
        iconColor: 'text-amber-600 dark:text-amber-400',
        title: t('ui', 'achievementStarter'),
        time: '5h ' + (t('common', 'ago') || 'ago'),
      },
      {
        id: '3',
        icon: Zap,
        iconBg: 'bg-primary/15 dark:bg-primary/20',
        iconColor: 'text-primary',
        title: '+50 XP - ' + t('dashboard', 'vocabulary'),
        time: '1d ' + (t('common', 'ago') || 'ago'),
      },
      {
        id: '4',
        icon: MessageSquare,
        iconBg: 'bg-sky-500/15 dark:bg-sky-400/20',
        iconColor: 'text-sky-600 dark:text-sky-400',
        title: t('dashboardData', 'tutorNazanin') + ' - Feedback',
        time: '2d ' + (t('common', 'ago') || 'ago'),
      },
    ],
    [t],
  );

  // ── KPI data with gradient accents ──
  const kpis: {
    key: string;
    icon: LucideIcon;
    value: number;
    iconBg: string;
    iconColor: string;
    gradient: string;
  }[] = [
    {
      key: 'studyStreak',
      icon: Flame,
      value: 7,
      iconBg: 'bg-orange-500/15 dark:bg-orange-400/20',
      iconColor: 'text-orange-600 dark:text-orange-400',
      gradient: 'bg-gradient-to-br from-orange-500/5 to-transparent',
    },
    {
      key: 'totalXp',
      icon: Star,
      value: 1250,
      iconBg: 'bg-amber-500/15 dark:bg-amber-400/20',
      iconColor: 'text-amber-600 dark:text-amber-400',
      gradient: 'bg-gradient-to-br from-amber-500/5 to-transparent',
    },
    {
      key: 'completedLessons',
      icon: CheckCircle2,
      value: 24,
      iconBg: 'bg-emerald-500/15 dark:bg-emerald-400/20',
      iconColor: 'text-emerald-600 dark:text-emerald-400',
      gradient: 'bg-gradient-to-br from-emerald-500/5 to-transparent',
    },
    {
      key: 'studyHours',
      icon: Clock,
      value: 9,
      iconBg: 'bg-sky-500/15 dark:bg-sky-400/20',
      iconColor: 'text-sky-600 dark:text-sky-400',
      gradient: 'bg-gradient-to-br from-sky-500/5 to-transparent',
    },
  ];

  // ── Quick actions with glass panels ──
  const quickActions: { key: string; icon: LucideIcon; view: AppView; color: string }[] = [
    { key: 'bookLesson', icon: Calendar, view: 'marketplace', color: 'from-teal-500 to-emerald-500' },
    { key: 'viewTutors', icon: Users, view: 'marketplace', color: 'from-sky-500 to-cyan-500' },
    { key: 'practiceAI', icon: Brain, view: 'landing', color: 'from-violet-500 to-purple-500' },
    { key: 'myProgress', icon: TrendingUp, view: 'student-dashboard', color: 'from-amber-500 to-orange-500' },
  ];

  const vocabData = useMemo(
    () => [
      { label: t('dashboardData', 'vocabEnglish'), count: 342, total: 500, color: 'bg-teal-500' },
      { label: t('dashboardData', 'vocabSpanish'), count: 180, total: 500, color: 'bg-amber-500' },
      { label: t('dashboardData', 'vocabArabic'), count: 95, total: 500, color: 'bg-rose-500' },
    ],
    [t],
  );

  // ── Sidebar navigation items ──
  const sidebarItems: SidebarItem[] = useMemo(
    () => [
      { key: 'overview', icon: LayoutDashboard, label: t('dashboard', 'welcome') },
      { key: 'upcomingLessons', icon: Calendar, label: t('dashboard', 'upcomingLessons'), view: 'student-dashboard', badge: String(upcomingLessons.length) },
      { key: 'vocabulary', icon: BookOpen, label: t('dashboard', 'vocabulary') },
      { key: 'achievements', icon: Trophy, label: t('dashboard', 'achievements') },
      { key: 'homework', icon: BarChart3, label: t('dashboard', 'homework') },
      { key: 'certificates', icon: Sparkles, label: t('dashboard', 'certificates') },
    ],
    [t, upcomingLessons.length],
  );

  const maxHours = Math.max(...studyData.map((x) => x.hours), 0.1);

  return (
    <div className="min-h-screen bg-background">
      {/* Command Palette */}
      <CommandPalette />

      <div className="mx-auto w-full max-w-[1600px] section-padding lg:px-8">
        {/* Mobile-safe top padding */}
        <div style={{ paddingTop: 'var(--safe-top, 0px)' }} />

        {/* ── Desktop: Sidebar + Main Content ── */}
        <div className="flex gap-6 lg:gap-8">
          {/* ── Animated Sidebar (Desktop Only) ── */}
          <DashboardSidebar
            collapsed={sidebarCollapsed}
            setCollapsed={setSidebarCollapsed}
            activeKey={activeSection}
            onNavigate={(view) => {
              triggerHaptic();
              setView(view);
            }}
            items={sidebarItems}
          />

          {/* ── Main Content ── */}
          <main className="flex-1 min-w-0 pb-6 lg:pb-10" style={{ paddingBottom: 'max(1.5rem, var(--safe-bottom, 0px))' }}>
            {/* ── Welcome Header ──────────────────────────── */}
            <motion.section
              aria-label="Welcome"
              {...fadeUpItem(0)}
              className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  transition={springGentle}
                >
                  <Avatar className="size-12 border-2 border-primary/20 shadow-soft">
                    <AvatarFallback className="bg-primary/10 text-lg font-bold text-primary">
                      {user?.name?.charAt(0) ?? 'S'}
                    </AvatarFallback>
                  </Avatar>
                </motion.div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {t('dashboard', 'welcome')}
                    <span className="text-gradient ps-2">{user?.name ?? ''}</span>
                  </h1>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {t('dashboard', 'weeklyProgress')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {/* Command Palette Trigger */}
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl gap-2 h-9 px-3 text-xs text-muted-foreground hover-lift"
                  onClick={() => {
                    window.dispatchEvent(
                      new KeyboardEvent('keydown', { key: 'k', metaKey: true }),
                    );
                  }}
                >
                  <Command className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t('ui', 'search')}</span>
                  <kbd className="hidden sm:flex h-4 min-w-4 items-center justify-center rounded bg-muted/60 border border-border/30 text-[8px] font-mono text-muted-foreground/50 px-0.5">
                    ⌘K
                  </kbd>
                </Button>
                <NotificationCenter />
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl hover-lift"
                  onClick={() => setView('marketplace')}
                >
                  <BookOpen className="size-4" />
                  <span className="hidden sm:inline">{t('dashboard', 'viewTutors')}</span>
                </Button>
                <Button
                  size="sm"
                  className="rounded-xl shadow-soft"
                  onClick={() => setView('marketplace')}
                >
                  <Sparkles className="size-4" />
                  <span>{t('dashboard', 'bookLesson')}</span>
                </Button>
              </div>
            </motion.section>

            {/* ── KPI Cards ───────────────────────────────── */}
            <motion.section
              aria-label="Key metrics"
              variants={staggerContainerAnimate}
              initial="initial"
              animate="animate"
              className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
            >
              {kpis.map((kpi, i) => (
                <KpiCard key={kpi.key} kpi={kpi} index={i} t={t} />
              ))}
            </motion.section>

            {/* ── Main Content Grid ─────────────────────── */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 mb-8">
              {/* ── Weekly Bar Chart (2/3 width) ── */}
              <motion.section
                aria-label={t('dashboard', 'weeklyProgress')}
                {...fadeUpItem(4)}
                className="glass-card lg:col-span-2"
              >
                <div className="flex items-center justify-between mb-5">
                  <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
                    <TrendingUp className="size-5 text-primary" />
                    {t('dashboard', 'weeklyProgress')}
                  </h2>
                  <Badge variant="secondary" className="text-xs shadow-soft">
                    {studyData.reduce((s, d) => s + d.hours, 0).toFixed(1)}{' '}
                    {t('common', 'hours')}
                  </Badge>
                </div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.5 }}
                  className="h-56 w-full"
                  role="img"
                  aria-label="Weekly study hours bar chart"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={studyData}
                      margin={{ top: 8, right: 0, left: -20, bottom: 0 }}
                      barCategoryGap="20%"
                    >
                      <defs>
                        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--primary)" stopOpacity={1} />
                          <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.4} />
                        </linearGradient>
                        <linearGradient id="barGradientMuted" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--muted-foreground)" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="var(--muted-foreground)" stopOpacity={0.1} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="var(--border)"
                        opacity={0.3}
                      />
                      <XAxis
                        dataKey="day"
                        tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals
                      />
                      <Bar dataKey="hours" radius={[8, 8, 0, 0]} maxBarSize={42}>
                        {studyData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={
                              entry.hours === 0
                                ? 'url(#barGradientMuted)'
                                : index === studyData.findIndex((d) => d.hours === maxHours)
                                  ? 'url(#barGradient)'
                                  : 'color-mix(in oklch, var(--primary) 40%, transparent)'
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </motion.div>
              </motion.section>

              {/* ── Right Column: Vocabulary + Quick Actions (1/3 width) ── */}
              <div className="flex flex-col gap-6">
                {/* Vocabulary Progress */}
                <motion.section
                  aria-label="Vocabulary progress"
                  {...fadeUpItem(5)}
                  className="glass-card flex-1"
                >
                  <h2 className="mb-5 flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
                    <BookOpen className="size-5 text-primary" />
                    {t('dashboard', 'vocabulary')}
                  </h2>
                  <div className="flex flex-col justify-center gap-5">
                    {vocabData.map((v, i) => (
                      <div key={v.label} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{v.label}</span>
                          <span className="tabular-nums text-muted-foreground">
                            {v.count}
                            <span className="text-muted-foreground/60"> / {v.total}</span>
                          </span>
                        </div>
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: 0.8,
                            delay: 0.6 + i * 0.12,
                            ease: easeOutExpo,
                          }}
                          style={{ transformOrigin: isRtl ? 'right' : 'left' }}
                        >
                          <Progress
                            value={(v.count / v.total) * 100}
                            className={cn(
                              'h-2.5 rounded-full',
                              v.color,
                              'dark:opacity-80',
                            )}
                          />
                        </motion.div>
                      </div>
                    ))}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1 }}
                      className="mt-auto rounded-xl bg-muted/40 p-3 text-center text-xs text-muted-foreground"
                    >
                      {vocabData.reduce((s, v) => s + v.count, 0).toLocaleString('en-US')} /{' '}
                      {vocabData.reduce((s, v) => s + v.total, 0).toLocaleString('en-US')}{' '}
                      {t('dashboard', 'vocabulary').toLowerCase()}
                    </motion.div>
                  </div>
                </motion.section>
              </div>
            </div>

            {/* ── Second Row: Lessons + Activity Feed ── */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 mb-8">
              {/* Upcoming Lessons */}
              <motion.section
                aria-label={t('dashboard', 'upcomingLessons')}
                {...fadeUpItem(6)}
                className="lg:col-span-2"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
                    <Calendar className="size-5 text-primary" />
                    {t('dashboard', 'upcomingLessons')}
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs text-muted-foreground hover-lift"
                    onClick={() => setView('marketplace')}
                  >
                    {t('common', 'seeAll')}
                    <ChevronRight
                      className={cn(
                        'size-3.5 transition-transform duration-200',
                        isRtl ? 'rotate-180' : '',
                      )}
                    />
                  </Button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {upcomingLessons.map((lesson, i) => (
                    <LessonCard
                      key={lesson.tutor}
                      lesson={lesson}
                      index={i}
                      t={t}
                      onNavigate={() => setView('marketplace')}
                    />
                  ))}
                </div>
              </motion.section>

              {/* Real-Time Activity Feed */}
              <motion.section
                aria-label="Recent Activity"
                {...fadeUpItem(7)}
                className="glass-card"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
                    <Zap className="size-5 text-primary" />
                    {t('dashboard', 'recentActivity')}
                  </h2>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ ...springBouncy, delay: 0.5 }}
                    className="h-2 w-2 rounded-full bg-emerald-500 shadow-glow"
                    aria-hidden="true"
                  />
                </div>
                <div className="max-h-80 overflow-y-auto scrollbar-smooth">
                  <ActivityTimeline activities={activities} />
                </div>
              </motion.section>
            </div>

            {/* ── Achievements ────────────────────────────── */}
            <motion.section
              aria-label={t('dashboard', 'achievements')}
              {...fadeUpItem(8)}
              className="mb-8"
            >
              <h2 className="mb-5 flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
                <Star className="size-5 text-amber-500" />
                {t('dashboard', 'achievements')}
                <Badge
                  variant="secondary"
                  className="ms-auto text-xs shadow-soft"
                >
                  {achievements.filter((a) => a.unlocked).length} / {achievements.length}
                </Badge>
              </h2>
              <ScrollArea className="w-full">
                <div className="flex gap-4 pb-4 pe-2" role="list">
                  {achievements.map((ach, i) => (
                    <AchievementCard
                      key={ach.name}
                      achievement={ach}
                      index={i}
                      t={t}
                    />
                  ))}
                </div>
                <ScrollBar orientation="horizontal" className="h-1.5" />
              </ScrollArea>
            </motion.section>

            {/* ── Quick Actions — Floating Action Panel ── */}
            <motion.section
              aria-label={t('dashboard', 'quickActions')}
              {...fadeUpItem(9)}
            >
              <h2 className="mb-5 flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
                <Target className="size-5 text-primary" />
                {t('dashboard', 'quickActions')}
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {quickActions.map((action, i) => {
                  const Icon = action.icon;
                  return (
                    <motion.button
                      key={action.key}
                      type="button"
                      initial={{ opacity: 0, y: 16, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ ...springSnappy, delay: 0.8 + i * 0.07 }}
                      whileHover={{ y: -4, transition: springGentle }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        triggerHaptic();
                        setView(action.view);
                      }}
                      className={cn(
                        'group flex w-full flex-col items-center gap-3 rounded-2xl border border-border/40 p-5',
                        'glass-card transition-all duration-300',
                        'hover:border-primary/30 hover:shadow-elevated',
                        'focus-ring touch-target-lg',
                      )}
                    >
                      <div
                        className={cn(
                          'flex size-12 items-center justify-center rounded-xl text-white',
                          'bg-gradient-to-br transition-all duration-300 group-hover:scale-110',
                          'shadow-soft',
                          action.color,
                        )}
                      >
                        <Icon className="size-5" />
                      </div>
                      <span className="text-sm font-medium">{t('dashboard', action.key)}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </motion.button>
                  );
                })}
              </div>
            </motion.section>

            {/* ── Floating Quick Actions (Mobile) ── */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...springSnappy, delay: 1.2 }}
              style={{ bottom: 'calc(5rem + var(--safe-bottom, 0px) + 0.5rem)' }}
              className="fixed start-4 end-4 z-30 lg:hidden"
            >
              <div className="glass-strong rounded-2xl border border-border/30 shadow-float p-2">
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                  {quickActions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={action.key}
                        type="button"
                        onClick={() => {
                          triggerHaptic();
                          setView(action.view);
                        }}
                        className={cn(
                          'flex shrink-0 flex-col items-center gap-1.5 rounded-xl px-4 py-2.5',
                          'text-muted-foreground hover:text-foreground',
                          'active:bg-accent/50 transition-all duration-200',
                          'touch-target outline-none',
                        )}
                      >
                        <div
                          className={cn(
                            'flex size-9 items-center justify-center rounded-lg text-white bg-gradient-to-br',
                            action.color,
                          )}
                        >
                          <Icon className="size-4" />
                        </div>
                        <span className="text-[10px] font-medium leading-tight text-center">
                          {t('dashboard', action.key)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}