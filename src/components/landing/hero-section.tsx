'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigation, useLocaleStore } from '@/stores';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';
import {
  snappySpring,
  fadeUpStaggered,
  staggerContainer,
  easeOutExpo,
} from '@/lib/animations';
import {
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Play,
  Users,
  BookOpen,
  GraduationCap,
  Star,
} from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════
   Animated Counter Hook — smooth 60fps ease-out cubic
   ═══════════════════════════════════════════════════════════════ */
function useAnimatedCounter(
  target: number,
  duration: number = 2200,
  decimals: number = 0,
  enabled: boolean = true,
) {
  const [animated, setAnimated] = useState(0);
  const rafRef = useRef<number>(0);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (!enabled || hasStarted.current) return;
    hasStarted.current = true;

    let start: number | null = null;
    const step = (ts: number) => {
      if (start === null) start = ts;
      const elapsed = ts - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimated(eased * target);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      }
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration, enabled]);

  const value = enabled ? animated : target;
  // Use en-US explicitly to avoid hydration mismatch with fa-IR digits (500 vs ۵۰۰)
  return decimals > 0 ? value.toFixed(decimals) : Math.round(value).toLocaleString('en-US');
}

/* ═══════════════════════════════════════════════════════════════
   HeroSection Component
   ═══════════════════════════════════════════════════════════════ */
export function HeroSection() {
  const { t } = useTranslation();
  const { setView } = useNavigation();
  const { locale } = useLocaleStore();

  const isRtl = locale === 'fa';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  // ─── Stats State ─────────────────────────────────────────
  const [stats, setStats] = useState({
    totalTutors: 500,
    totalStudents: 60000,
    totalLessons: 235000,
    avgRating: 4.8,
  });
  const [statsReady, setStatsReady] = useState(false);

  useEffect(() => {
    fetch('/api/stats')
      .then((r) => r.json())
      .then((data) => {
        if (data.totalTutors) {
          setStats({
            totalTutors: data.totalTutors || 500,
            totalStudents: (data.totalStudents || 12000) + 48000,
            totalLessons: (data.totalLessons || 0) + 150000,
            avgRating: data.avgRating || 4.8,
          });
        }
        // Small delay so counter animation is visible
        setTimeout(() => setStatsReady(true), 400);
      })
      .catch(() => {
        setStatsReady(true);
      });
  }, []);

  // ─── Animated Counters ───────────────────────────────────
  const tutorCount = useAnimatedCounter(stats.totalTutors, 2000, 0, statsReady);
  const studentK = useAnimatedCounter(stats.totalStudents / 1000, 2200, 0, statsReady);
  const lessonK = useAnimatedCounter(stats.totalLessons / 1000, 2400, 0, statsReady);
  const ratingVal = useAnimatedCounter(stats.avgRating, 1800, 1, statsReady);

  // ─── Mouse Parallax ──────────────────────────────────────
  const sectionRef = useRef<HTMLElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 40, damping: 30, mass: 1.5 });
  const smoothY = useSpring(mouseY, { stiffness: 40, damping: 30, mass: 1.5 });

  // Different parallax intensities per depth layer
  const orb1X = useTransform(smoothX, [0, 1], [-30, 30]);
  const orb1Y = useTransform(smoothY, [0, 1], [-20, 20]);
  const orb2X = useTransform(smoothX, [0, 1], [25, -25]);
  const orb2Y = useTransform(smoothY, [0, 1], [18, -18]);
  const orb3X = useTransform(smoothX, [0, 1], [-18, 18]);
  const orb3Y = useTransform(smoothY, [0, 1], [-25, 25]);
  const orb4X = useTransform(smoothX, [0, 1], [15, -15]);
  const orb4Y = useTransform(smoothY, [0, 1], [12, -12]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  }, [mouseX, mouseY]);

  // ─── Stat Items ──────────────────────────────────────────
  const statItems = [
    {
      icon: Users,
      value: `${tutorCount}+`,
      label: t('hero', 'stats.tutors'),
    },
    {
      icon: GraduationCap,
      value: `${studentK}K+`,
      label: t('hero', 'stats.students'),
    },
    {
      icon: BookOpen,
      value: `${lessonK}K+`,
      label: t('hero', 'stats.lessons'),
    },
    {
      icon: Star,
      value: `${ratingVal}/5`,
      label: t('hero', 'stats.rating'),
    },
  ];

  return (
    <section
      id="hero-section"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      className="relative overflow-hidden noise"
      aria-label="Hero"
    >
      {/* ═══ Animated Gradient Mesh Background ═══ */}
      <div
        className="absolute inset-0 mesh-gradient mesh-gradient-animated"
        aria-hidden="true"
      />

      {/* ═══ Floating Organic Orbs — Depth Layers ═══ */}
      {/* Layer 1: Far background — massive, very subtle */}
      <motion.div
        style={{ x: orb1X, y: orb1Y }}
        className="absolute -top-32 -start-48 w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] lg:w-[600px] lg:h-[600px] rounded-full animate-float-slow opacity-40 pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 rounded-full blur-[120px] bg-teal-500/18 dark:bg-teal-400/10"
        />
      </motion.div>

      <motion.div
        style={{ x: orb2X, y: orb2Y }}
        className="absolute -bottom-24 -end-40 w-[280px] h-[280px] sm:w-[380px] sm:h-[380px] lg:w-[550px] lg:h-[550px] rounded-full animate-float opacity-35 pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 rounded-full blur-[100px] bg-cyan-500/15 dark:bg-cyan-400/8"
        />
      </motion.div>

      {/* Layer 2: Mid-depth — medium, more visible */}
      <motion.div
        style={{ x: orb3X, y: orb3Y }}
        className="absolute top-20 end-[10%] w-[200px] h-[200px] sm:w-[300px] sm:h-[300px] lg:w-[400px] lg:h-[400px] rounded-full animate-float-slow opacity-50 pointer-events-none z-10"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 rounded-full blur-[100px] bg-emerald-500/20 dark:bg-emerald-400/10"
        />
      </motion.div>

      {/* Layer 3: Near foreground — smaller, most vivid */}
      <motion.div
        style={{ x: orb4X, y: orb4Y }}
        className="absolute bottom-32 start-[15%] w-[200px] h-[200px] sm:w-[250px] sm:h-[250px] lg:w-[300px] lg:h-[300px] rounded-full animate-float-fast opacity-50 pointer-events-none z-20"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 rounded-full blur-[80px] bg-teal-400/18 dark:bg-teal-300/10"
        />
      </motion.div>

      {/* ═══ Subtle vignette overlay ═══ */}
      <div
        className="absolute inset-0 pointer-events-none z-[5] hero-vignette"
        aria-hidden="true"
      />

      {/* ═══ Main Content ═══ */}
      <div className="relative z-30 container mx-auto px-4 sm:px-6 py-24 sm:py-32 lg:py-44">
        <motion.div
          className="max-w-4xl mx-auto text-center"
          variants={staggerContainer}
          initial={false}
          animate="visible"
        >
          {/* ─── Premium Badge ─── */}
          <motion.div variants={fadeUpStaggered} custom={0} className="mb-8 sm:mb-10">
            <Badge
              variant="outline"
              className={cn(
                'relative inline-flex items-center gap-2.5 px-5 py-2.5',
                'text-sm font-medium tracking-wide',
                'border-primary/20 bg-primary/[0.04] text-primary',
                'shadow-glow',
                'transition-all duration-300',
                'hover:bg-primary/[0.08] hover:border-primary/30',
              )}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t('ui', 'aiPowered')}</span>
            </Badge>
          </motion.div>

          {/* ─── Oversized Headline ─── */}
          <motion.h1
            variants={fadeUpStaggered}
            custom={1}
            className="text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight leading-[1.08] sm:leading-[1.06] lg:leading-[1.04]"
          >
            <span className="text-foreground/90">{t('hero', 'title')}</span>
            <br />
            <span className="text-gradient">{t('hero', 'titleHighlight')}</span>
          </motion.h1>

          {/* ─── Refined Subtitle ─── */}
          <motion.p
            variants={fadeUpStaggered}
            custom={2}
            className={cn(
              'mt-6 sm:mt-8 text-base sm:text-lg lg:text-xl font-light',
              'text-muted-foreground/80 max-w-2xl mx-auto leading-relaxed sm:leading-relaxed',
            )}
          >
            {t('hero', 'subtitle')}
          </motion.p>

          {/* ─── Premium CTA Buttons ─── */}
          <motion.div
            variants={fadeUpStaggered}
            custom={3}
            className={cn(
              'mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-center gap-4',
            )}
          >
            {/* Primary CTA — glow on hover */}
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} transition={snappySpring}>
              <Button
                size="lg"
                className={cn(
                  'h-13 sm:h-14 px-8 sm:px-10 text-base font-semibold rounded-2xl gap-2.5',
                  'bg-primary text-primary-foreground',
                  'hover:shadow-glow transition-shadow duration-300',
                )}
                onClick={() => setView('auth-register')}
              >
                {t('hero', 'cta')}
                <ArrowIcon className="h-4 w-4" />
              </Button>
            </motion.div>

            {/* Secondary CTA — glass effect */}
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} transition={snappySpring}>
              <Button
                size="lg"
                variant="outline"
                className={cn(
                  'h-13 sm:h-14 px-8 sm:px-10 text-base font-medium rounded-2xl gap-2.5',
                  'glass border-border/20 dark:border-white/10',
                  'hover:bg-card/80 dark:hover:bg-white/5',
                  'transition-all duration-300',
                )}
                onClick={() => setView('marketplace')}
              >
                <Play className="h-4 w-4" />
                {t('hero', 'ctaSecondary')}
              </Button>
            </motion.div>
          </motion.div>

          {/* ─── Animated Statistics Row ─── */}
          <motion.div
            variants={fadeUpStaggered}
            custom={4}
            className="mt-16 sm:mt-20 lg:mt-24 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-3xl mx-auto"
          >
            {statItems.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={false}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.8 + i * 0.12,
                    ease: easeOutExpo,
                  }}
                  className={cn(
                    'group relative rounded-2xl p-4 sm:p-5 text-center',
                    'glass border-border/15 dark:border-white/5',
                    'transition-all duration-300',
                    'hover:border-primary/20 hover:shadow-soft',
                  )}
                >
                  {/* Subtle top accent line */}
                  <div
                    className={cn(
                    'absolute top-0 start-1/2 -translate-x-1/2 w-8 h-px rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500',
                    'bg-primary/60',
                  )}
                  />
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Icon className="h-3.5 w-3.5 text-primary/60" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground tabular-nums">
                    {stat.value}
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-muted-foreground/70 font-medium">
                    {stat.label}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>

      {/* ═══ Bottom fade-out gradient ═══ */}
      <div
        className="absolute bottom-0 start-0 end-0 h-24 pointer-events-none z-[25] bg-gradient-to-b from-transparent to-background/60"
        aria-hidden="true"
      />
    </section>
  );
}