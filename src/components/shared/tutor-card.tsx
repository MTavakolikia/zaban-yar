'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  Heart,
  Star,
  Clock,
  Users,
  MessageCircle,
  CheckCircle,
  Crown,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { useNavigation, useFavorites, useLocaleStore } from '@/stores';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';

export interface TutorCardData {
  id: string;
  userId: string;
  slug: string;
  headline: string;
  description: string;
  hourlyRate: number;
  trialPrice: number | null;
  currency: string;
  avgRating: number;
  totalStudents: number;
  totalLessons: number;
  totalHours: number;
  responseRate: number;
  responseTime: string;
  isFeatured: boolean;
  isTopTutor: boolean;
  isVerified: boolean;
  accent: string | null;
  gender: string | null;
  nativeLanguage: string | null;
  languages: string;
  user: {
    name: string | null;
    displayName: string | null;
    avatar: string | null;
  };
  language: {
    id: string;
    name: string;
    nameEn: string;
    code: string;
    flag: string;
  } | null;
}

interface TutorCardProps {
  tutor: TutorCardData;
  index?: number;
  variant?: 'default' | 'compact';
}

import { springFloat, springGentle, cardEntrance, easeOutExpo } from '@/lib/animations';

/* ─── Stat divider ─── */
function StatDivider() {
  return (
    <span
      className="w-px h-3 bg-border/40 shrink-0"
      aria-hidden="true"
    />
  );
}

/* ─── Main Component ─── */
export function TutorCard({
  tutor,
  index = 0,
  variant = 'default',
}: TutorCardProps) {
  const { t } = useTranslation();
  const { navigateToTutor } = useNavigation();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { locale } = useLocaleStore();
  const favorited = isFavorite(tutor.userId);

  const name = tutor.user.displayName || tutor.user.name || '';
  const initials = name
    .split(' ')
    .map((n: string) => n.charAt(0))
    .join('')
    .slice(0, 2);
  const langName = locale === 'fa' ? tutor.language?.name : tutor.language?.nameEn;

  /* ─── 3D tilt values ─── */
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [3, -3]), springGentle);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-3, 3]), springGentle);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(px);
    y.set(py);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  /* ─── Card entrance animation ─── */
  const containerVariants = cardEntrance(index);

  const isCompact = variant === 'compact';

  return (
    <motion.div
      variants={containerVariants}
      initial={false}
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
    >
      <motion.div
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        whileHover={{ y: -4 }}
        transition={springFloat}
      >
        <Card
          className={cn(
            /* ─── Base ─── */
            'group relative overflow-hidden cursor-pointer',
            /* ─── Rounded ─── */
            'rounded-2xl',
            /* ─── Padding ─── */
            isCompact ? 'p-4 sm:p-5' : 'p-5 sm:p-6',
            /* ─── Border — subtle default, visible on hover ─── */
            'border border-border/20',
            'hover:border-primary/25',
            'transition-[border-color,box-shadow] duration-500 ease-out',
            /* ─── Shadow — soft default, float on hover ─── */
            'shadow-soft',
            'hover:shadow-float',
            /* ─── Background — not flat white: subtle gradient mesh overlay ─── */
            'bg-gradient-to-b from-background/80 via-card to-card',
            'dark:from-card/90 dark:via-card dark:to-card',
            /* ─── Noise texture ─── */
            'noise',
          )}
          onClick={() => navigateToTutor(tutor.slug)}
        >
          {/* ═══ Gradient mesh glow — top-start corner ═══ */}
          <div
            className={cn(
              'pointer-events-none absolute -top-16 -start-16 w-40 h-40 rounded-full opacity-0',
              'bg-gradient-to-br from-teal-400/12 via-cyan-400/8 to-emerald-400/6',
              'dark:from-teal-500/8 dark:via-cyan-500/5 dark:to-emerald-500/4',
              'blur-3xl',
              'group-hover:opacity-100 transition-opacity duration-700 ease-out',
              'z-0',
            )}
            aria-hidden="true"
          />
          {/* Secondary subtle glow — bottom-end */}
          <div
            className={cn(
              'pointer-events-none absolute -bottom-20 -end-20 w-48 h-48 rounded-full opacity-0',
              'bg-gradient-to-tl from-emerald-400/8 to-transparent',
              'dark:from-emerald-500/5',
              'blur-3xl',
              'group-hover:opacity-100 transition-opacity duration-1000 ease-out delay-100',
              'z-0',
            )}
            aria-hidden="true"
          />

          {/* ═══ Content wrapper — above glows ═══ */}
          <div className="relative z-10 flex flex-col gap-4">
            {/* ─── Row 1: Badges + Favorite ─── */}
            <div className="flex items-center justify-between gap-2">
              {/* Badges */}
              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                {tutor.isTopTutor && (
                  <Badge
                    className={cn(
                      'gap-1 text-[10px] font-medium',
                      'bg-gradient-to-r from-amber-500/10 to-amber-500/20',
                      'dark:from-amber-400/10 dark:to-amber-400/18',
                      'text-amber-700 dark:text-amber-400',
                      'border border-amber-500/15 dark:border-amber-400/12',
                      'rounded-full px-2.5 py-0.5',
                      'shadow-[0_1px_2px_oklch(0_0_0/4%)]',
                      isCompact && 'text-[9px] px-2',
                    )}
                  >
                    <Crown className="h-3 w-3 text-amber-500 dark:text-amber-400" />
                    {t('marketplace', 'topTutor')}
                  </Badge>
                )}
                {tutor.isVerified && (
                  <Badge
                    className={cn(
                      'gap-1 text-[10px] font-medium',
                      'bg-emerald-500/8 dark:bg-emerald-400/8',
                      'text-emerald-700 dark:text-emerald-400',
                      'border border-emerald-500/12 dark:border-emerald-400/10',
                      'rounded-full px-2.5 py-0.5',
                      /* Subtle ring effect */
                      'ring-1 ring-emerald-500/8 dark:ring-emerald-400/6',
                      isCompact && 'text-[9px] px-2',
                    )}
                  >
                    <CheckCircle className="h-3 w-3" />
                    {t('common', 'verified')}
                  </Badge>
                )}
                {tutor.nativeLanguage && tutor.nativeLanguage !== 'fa' && (
                  <Badge
                    className={cn(
                      'gap-1 text-[10px] font-medium',
                      'bg-cyan-500/8 dark:bg-cyan-400/8',
                      'text-cyan-700 dark:text-cyan-400',
                      'border border-cyan-500/12 dark:border-cyan-400/10',
                      'rounded-full px-2.5 py-0.5',
                      isCompact && 'text-[9px] px-2',
                    )}
                  >
                    <Zap className="h-3 w-3" />
                    {t('marketplace', 'nativeSpeaker')}
                  </Badge>
                )}
              </div>

              {/* Favorite Button */}
              <motion.div
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.92 }}
                transition={springGentle}
                className="shrink-0"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    'h-11 w-11 -m-1 rounded-full touch-target',
                    'hover:bg-red-50 dark:hover:bg-red-500/10',
                    'transition-colors duration-200',
                  )}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(tutor.userId);
                  }}
                  aria-label={favorited ? t('ui', 'removeFavorites') : t('ui', 'addFavorites')}
                >
                  <motion.span
                    animate={{
                      scale: favorited ? [1, 1.25, 1] : 1,
                    }}
                    transition={{ duration: 0.35, ease: 'easeInOut' }}
                  >
                    <Heart
                      className={cn(
                        'h-4 w-4 transition-all duration-300',
                        favorited
                          ? 'fill-red-500 text-red-500'
                          : 'text-muted-foreground/60 group-hover:text-muted-foreground',
                      )}
                    />
                  </motion.span>
                </Button>
              </motion.div>
            </div>

            {/* ─── Row 2: Avatar + Name + Language ─── */}
            <div className="flex items-center gap-3.5">
              {/* Avatar with optional top-tutor gradient ring */}
              <div className="relative shrink-0">
                {tutor.isTopTutor && (
                  <div
                    className={cn(
                      'absolute -inset-[3px] rounded-full',
                      'bg-gradient-to-br from-amber-400/40 via-amber-500/20 to-amber-600/30',
                      'dark:from-amber-400/25 dark:via-amber-500/15 dark:to-amber-600/20',
                      'animate-pulse-glow',
                    )}
                    aria-hidden="true"
                  />
                )}
                <div
                  className={cn(
                    'relative w-12 h-12 sm:w-14 sm:h-14 rounded-full',
                    'flex items-center justify-center shrink-0',
                    'bg-gradient-to-br from-teal-500/10 via-cyan-500/8 to-emerald-500/12',
                    'dark:from-teal-400/15 dark:via-cyan-400/10 dark:to-emerald-400/15',
                    'text-primary font-bold',
                    'text-sm sm:text-base',
                    'ring-1 ring-white/50 dark:ring-white/10',
                    'group-hover:ring-primary/20 transition-all duration-500',
                  )}
                >
                  {tutor.user.avatar ? (
                    <img
                      src={tutor.user.avatar}
                      alt={name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="select-none">{initials}</span>
                  )}
                </div>
              </div>

              {/* Name + Language */}
              <div className="flex-1 min-w-0">
                <h3
                  className={cn(
                    'font-semibold truncate transition-colors duration-300',
                    'group-hover:text-primary',
                    isCompact ? 'text-sm' : 'text-[15px] sm:text-base',
                    'tracking-[-0.01em]',
                  )}
                >
                  {name}
                </h3>
                {langName && (
                  <p
                    className={cn(
                      'text-muted-foreground flex items-center gap-1.5 mt-0.5',
                      isCompact ? 'text-[11px]' : 'text-xs',
                    )}
                  >
                    <span className="text-sm leading-none">{tutor.language?.flag}</span>
                    <span className="truncate">{langName}</span>
                  </p>
                )}
              </div>
            </div>

            {/* ─── Row 3: Headline ─── */}
            {!isCompact && (
              <p
                className={cn(
                  'text-sm text-muted-foreground',
                  'line-clamp-2 leading-[1.7] tracking-[-0.005em]',
                )}
              >
                {tutor.headline}
              </p>
            )}

            {/* ─── Row 4: Stats ─── */}
            <div
              className={cn(
                'flex items-center gap-0 flex-wrap',
                'text-[11px] sm:text-xs text-muted-foreground',
              )}
            >
              {/* Rating */}
              <span className="flex items-center gap-1 ps-0.5 pe-2.5 py-1">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-foreground text-[12px]">
                  {tutor.avgRating.toFixed(1)}
                </span>
              </span>

              {(!isCompact || tutor.totalStudents > 0) && (
                <>
                  <StatDivider />
                  <span className="flex items-center gap-1 ps-2.5 pe-2.5 py-1">
                    <Users className="h-3 w-3 opacity-60" />
                    <span>
                      {tutor.totalStudents.toLocaleString()} {t('hero', 'stats.students')}
                    </span>
                  </span>
                </>
              )}

              {(!isCompact || tutor.totalLessons > 0) && (
                <>
                  <StatDivider />
                  <span className="flex items-center gap-1 ps-2.5 pe-2.5 py-1">
                    <MessageCircle className="h-3 w-3 opacity-60" />
                    <span>
                      {tutor.totalLessons.toLocaleString()} {t('marketplace', 'lessons_count')}
                    </span>
                  </span>
                </>
              )}

              {!isCompact && (
                <>
                  <StatDivider />
                  <span className="flex items-center gap-1 ps-2.5 py-1">
                    <Clock className="h-3 w-3 opacity-60" />
                    <span>{tutor.responseTime}</span>
                  </span>
                </>
              )}
            </div>

            {/* ─── Row 5: Price + CTA ─── */}
            <div
              className={cn(
                'flex items-center justify-between pt-4',
                'border-t border-border/50 dark:border-border/30',
                'mt-0.5',
              )}
            >
              {/* Price */}
              <div className="flex flex-col gap-0.5">
                <div className="flex items-baseline gap-1">
                  <span
                    className={cn(
                      'font-bold tracking-tight',
                      'text-xl sm:text-2xl text-foreground',
                    )}
                  >
                    {t('common', 'currencySymbol')}{tutor.hourlyRate}
                  </span>
                  <span
                    className={cn(
                      'text-muted-foreground font-normal',
                      'text-[11px] sm:text-xs',
                    )}
                  >
                    / {t('marketplace', 'perHour')}
                  </span>
                </div>
                {tutor.trialPrice !== null && (
                  <p
                    className={cn(
                      'text-primary font-medium',
                      isCompact ? 'text-[10px]' : 'text-[11px]',
                      'tracking-wide',
                    )}
                  >
                    {tutor.trialPrice === 0
                      ? t('marketplace', 'trialLesson')
                      : `$${tutor.trialPrice} ${t('marketplace', 'trialLesson')}`}
                  </p>
                )}
              </div>

              {/* Book Trial Button */}
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Button
                  size={isCompact ? 'sm' : 'default'}
                  className={cn(
                    'rounded-xl font-medium',
                    'bg-gradient-to-r from-primary via-teal-600 to-primary',
                    'dark:from-primary dark:via-teal-500 dark:to-primary',
                    'bg-[length:200%_100%]',
                    'hover:bg-[position:100%_0]',
                    'shadow-sm hover:shadow-md',
                    'hover:shadow-primary/15',
                    'transition-[box-shadow,background-position] duration-500',
                    isCompact && 'h-8 min-h-[44px] sm:min-h-0 px-3 text-xs gap-1.5',
                  )}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateToTutor(tutor.slug);
                  }}
                >
                  {t('marketplace', 'bookTrial')}
                </Button>
              </motion.div>
            </div>
          </div>

          {/* ═══ Subtle top highlight edge — Apple-style ═══ */}
          <div
            className={cn(
              'pointer-events-none absolute inset-x-0 top-0 h-px',
              'bg-gradient-to-r from-transparent via-white/40 to-transparent',
              'dark:via-white/8',
              'z-20',
            )}
            aria-hidden="true"
          />
        </Card>
      </motion.div>
    </motion.div>
  );
}