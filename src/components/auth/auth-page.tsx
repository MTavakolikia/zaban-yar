'use client';

import { useState, useEffect, useCallback, useMemo, useRef, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { useNavigation, useAuth, useLocaleStore } from '@/stores';
import { useTranslation } from '@/i18n';
import { useKeyboardOpen } from '@/hooks/use-keyboard-open';
import { cn } from '@/lib/utils';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  BookOpen,
  Phone,
  ArrowLeft,
  CheckCircle2,
  Star,
  Users,
  GraduationCap,
} from 'lucide-react';

/* ═══════════════════════════════════════════════════════════
   Brand Icons (inline SVG for Google & Apple)
   ═══════════════════════════════════════════════════════════ */

function GoogleIcon() {
  return (
    <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════
   Password Strength Calculator
   ═══════════════════════════════════════════════════════════ */

type StrengthLevel = 'none' | 'weak' | 'fair' | 'strong';

function getPasswordStrength(password: string): { level: StrengthLevel; score: number } {
  if (!password) return { level: 'none', score: 0 };
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { level: 'weak', score: 33 };
  if (score <= 4) return { level: 'fair', score: 66 };
  return { level: 'strong', score: 100 };
}

const strengthColors: Record<StrengthLevel, string> = {
  none: 'bg-muted',
  weak: 'bg-red-500',
  fair: 'bg-amber-500',
  strong: 'bg-emerald-500',
};

const strengthColorVars: Record<StrengthLevel, string> = {
  none: 'var(--muted-foreground)',
  weak: 'var(--destructive)',
  fair: 'light-dark(oklch(0.78 0.16 75), oklch(0.84 0.16 75))',
  strong: 'var(--primary)',
};

/* ═══════════════════════════════════════════════════════════
   Floating-Label Premium Input Field
   ═══════════════════════════════════════════════════════════ */

interface FloatFieldProps {
  id: string;
  name: string;
  type: string;
  label: string;
  dir?: 'ltr' | 'rtl';
  icon: React.ReactNode;
  hasToggle?: boolean;
  toggleVisible?: boolean;
  onToggle?: () => void;
  toggleLabel?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  autoComplete?: string;
}

function FloatField({
  id,
  name,
  type,
  label,
  dir,
  icon,
  hasToggle,
  toggleVisible,
  onToggle,
  toggleLabel,
  value,
  onChange,
  autoComplete,
}: FloatFieldProps) {
  return (
    <div className="relative group">
      {/* Start Icon */}
      <div className="pointer-events-none absolute start-4 top-1/2 z-10 -translate-y-1/2 text-muted-foreground/40 transition-colors duration-300 group-focus-within:text-primary/60">
        {icon}
      </div>

      {/* Input */}
      <Input
        id={id}
        name={name}
        type={type}
        dir={dir}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        placeholder=" "
        className={cn(
          'peer h-[52px] w-full rounded-2xl',
          'border border-border/30 bg-muted/10',
          'ps-11',
          hasToggle ? 'pe-11' : 'pe-4',
          'text-sm text-foreground placeholder-transparent',
          'shadow-none',
          'focus-visible:border-primary/30 focus-visible:ring-primary/10 focus-visible:ring-[3px]',
          'transition-all duration-300 outline-none',
          'dark:bg-muted/5',
        )}
      />

      {/* Floating Label */}
      <Label
        htmlFor={id}
        className={cn(
          'absolute start-11 top-1/2 z-10 -translate-y-1/2',
          'text-[15px] font-normal text-muted-foreground/50',
          'transition-all duration-300 ease-out pointer-events-none',
          'peer-focus:top-2.5',
          'peer-focus:-translate-y-0',
          'peer-focus:text-xs',
          'peer-focus:text-primary/70',
          'peer-focus:font-medium',
          'peer-not-placeholder-shown:top-2.5',
          'peer-not-placeholder-shown:-translate-y-0',
          'peer-not-placeholder-shown:text-xs',
          'peer-not-placeholder-shown:font-medium',
        )}
      >
        {label}
      </Label>

      {/* Password Eye Toggle */}
      {hasToggle && (
        <button
          type="button"
          onClick={onToggle}
          className={cn(
            'absolute end-2.5 top-1/2 z-10 -translate-y-1/2',
            'flex h-11 w-11 items-center justify-center',
            'rounded-xl text-muted-foreground/40',
            'hover:text-muted-foreground/70 hover:bg-muted/30',
            'transition-all duration-200',
          )}
          tabIndex={-1}
          aria-label={toggleLabel || 'Toggle password visibility'}
        >
          {toggleVisible ? (
            <EyeOff className="h-[16px] w-[16px]" />
          ) : (
            <Eye className="h-[16px] w-[16px]" />
          )}
        </button>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Floating Geometric Shapes
   ═══════════════════════════════════════════════════════════ */

function FloatingShapes() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {/* Circle 1 */}
      <div
        className={cn(
          'absolute w-20 h-20 rounded-full',
          'bg-primary/8 dark:bg-primary/5',
          'border border-primary/10',
          'animate-float-slow',
        )}
        style={{ top: '12%', insetInlineStart: '15%' }}
      />
      {/* Circle 2 */}
      <div
        className={cn(
          'absolute w-14 h-14 rounded-full',
          'bg-accent/10 dark:bg-accent/6',
          'animate-float',
        )}
        style={{ top: '65%', insetInlineStart: '70%' }}
      />
      {/* Triangle */}
      <div
        className={cn(
          'absolute w-10 h-10',
          'animate-float-fast',
        )}
        style={{ top: '35%', insetInlineStart: '80%', animationDelay: '1s' }}
      >
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <polygon points="20,4 36,36 4,36" fill="none" stroke="var(--primary)" strokeOpacity="0.15" strokeWidth="1.5" />
        </svg>
      </div>
      {/* Hexagon */}
      <div
        className={cn(
          'absolute w-16 h-16',
          'animate-float',
        )}
        style={{ top: '75%', insetInlineStart: '25%', animationDelay: '2s' }}
      >
        <svg viewBox="0 0 60 60" className="w-full h-full">
          <polygon points="30,3 55,17 55,43 30,57 5,43 5,17" fill="none" stroke="var(--primary)" strokeOpacity="0.12" strokeWidth="1.2" />
        </svg>
      </div>
      {/* Circle 3 — large decorative orb */}
      <div
        className={cn(
          'absolute w-40 h-40 rounded-full',
          'bg-gradient-to-br from-primary/6 to-transparent dark:from-primary/4',
          'animate-float-slow',
          'blur-xl',
        )}
        style={{ bottom: '10%', insetInlineStart: '50%', animationDelay: '3s' }}
      />
      {/* Circle 4 — small orb top-right */}
      <div
        className={cn(
          'absolute w-6 h-6 rounded-full',
          'bg-primary/20 dark:bg-primary/15',
          'animate-pulse-glow',
        )}
        style={{ top: '20%', insetInlineEnd: '20%' }}
      />
      {/* Circle 5 */}
      <div
        className={cn(
          'absolute w-8 h-8 rounded-full',
          'bg-accent/15 dark:bg-accent/10',
          'animate-float-fast',
        )}
        style={{ bottom: '25%', insetInlineEnd: '15%', animationDelay: '0.5s' }}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Testimonial Cards (auto-cycling)
   ═══════════════════════════════════════════════════════════ */

interface Testimonial {
  name: string;
  role: string;
  text: string;
  avatar: string;
}

function useTestimonials(): { testimonials: Testimonial[]; currentIdx: number } {
  const { t, locale } = useTranslation();

  const testimonials = useMemo<Testimonial[]>(() => [
    {
      name: t('ui', 'testimonial1Author'),
      role: t('ui', 'testimonial1Role'),
      text: t('ui', 'testimonial1'),
      avatar: 'S',
    },
    {
      name: t('ui', 'testimonial2Author'),
      role: t('ui', 'testimonial2Role'),
      text: t('ui', 'testimonial2'),
      avatar: 'A',
    },
    {
      name: t('ui', 'testimonial3Author'),
      role: t('ui', 'testimonial3Role'),
      text: t('ui', 'testimonial3'),
      avatar: 'M',
    },
  ], [locale, t]);

  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  return { testimonials, currentIdx };
}

function TestimonialCards() {
  const { testimonials, currentIdx } = useTestimonials();

  return (
    <div className="w-full max-w-[340px] mx-auto mt-8">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIdx}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            'rounded-2xl p-5',
            'glass-ultra',
            'shadow-soft',
          )}
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">
              {testimonials[currentIdx].avatar}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{testimonials[currentIdx].name}</p>
              <p className="text-xs text-muted-foreground/60">{testimonials[currentIdx].role}</p>
            </div>
            <div className="ms-auto flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3 w-3 text-amber-400 fill-amber-400" />
              ))}
            </div>
          </div>
          <p className="text-[13px] leading-relaxed text-muted-foreground/70">
            &ldquo;{testimonials[currentIdx].text}&rdquo;
          </p>
        </motion.div>
      </AnimatePresence>
      {/* Dots */}
      <div className="flex justify-center gap-1.5 mt-3">
        {testimonials.map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-1.5 rounded-full transition-all duration-500',
              i === currentIdx
                ? 'w-6 bg-primary/70'
                : 'w-1.5 bg-muted-foreground/20',
            )}
          />
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Showcase Panel (LEFT in LTR / RIGHT in RTL)
   ═══════════════════════════════════════════════════════════ */

function ShowcasePanel() {
  const { t } = useTranslation();
  const { direction } = useLocaleStore();

  return (
    <div
      className={cn(
        'relative hidden lg:flex flex-col items-center justify-center',
        'h-dvh overflow-hidden',
        'mesh-gradient mesh-gradient-animated',
        'p-8 lg:p-12',
      )}
    >
      <FloatingShapes />

      <div className="relative z-10 flex flex-col items-center text-center max-w-[420px]">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-4"
        >
          <div className="flex items-center justify-center h-14 w-14 rounded-2xl bg-background/60 dark:bg-background/20 backdrop-blur-xl shadow-soft">
            <BookOpen className="h-7 w-7 text-primary" strokeWidth={1.8} />
          </div>
        </motion.div>

        {/* Brand Name */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-3xl font-bold text-gradient mb-2"
        >
          {t('brand', 'name')}
        </motion.h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="text-sm leading-relaxed text-foreground/60 max-w-[300px]"
        >
          {t('brand', 'tagline')}
        </motion.p>

        {/* Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-6 mt-6"
        >
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary/60" />
            <span className="text-xs font-semibold text-foreground/70">
              {direction === 'rtl' ? '500+' : '500+'}
            </span>
            <span className="text-xs text-muted-foreground/50">{t('hero', 'stats.tutors')}</span>
          </div>
          <div className="h-4 w-px bg-border/30" />
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-primary/60" />
            <span className="text-xs font-semibold text-foreground/70">50,000+</span>
            <span className="text-xs text-muted-foreground/50">{t('hero', 'stats.students')}</span>
          </div>
          <div className="h-4 w-px bg-border/30" />
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
            <span className="text-xs font-semibold text-foreground/70">4.9</span>
          </div>
        </motion.div>

        {/* Testimonials */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full"
        >
          <TestimonialCards />
        </motion.div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Shimmer Button
   ═══════════════════════════════════════════════════════════ */

function GradientButton({
  children,
  type = 'submit',
  onClick,
  className,
  disabled,
}: {
  children: React.ReactNode;
  type?: 'button' | 'submit';
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'group relative w-full h-[52px] rounded-2xl overflow-hidden',
        'bg-gradient-to-l from-primary to-teal-400',
        'text-white text-sm font-semibold tracking-wide',
        'shadow-glow',
        'hover:scale-[1.01] active:scale-[0.99]',
        'transition-transform duration-200 ease-out',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:opacity-50 disabled:pointer-events-none',
        className,
      )}
    >
      {/* Shimmer Overlay */}
      <div
        className={cn(
          'absolute inset-0',
          'opacity-0 group-hover:opacity-100',
          'transition-opacity duration-500',
        )}
        style={{
          backgroundSize: '200% 100%',
          backgroundImage:
            'linear-gradient(to left, transparent 30%, rgba(255,255,255,0.15) 50%, transparent 70%)',
          animation: 'shimmer 2s ease-in-out infinite',
        }}
      />
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════
   Password Strength Bar
   ═══════════════════════════════════════════════════════════ */

function PasswordStrengthBar({ password }: { password: string }) {
  const { t } = useTranslation();
  const { level, score } = getPasswordStrength(password);

  if (level === 'none') return null;

  return (
    <div className="mt-2 ms-1 space-y-1.5">
      <div className="h-1.5 w-full rounded-full bg-muted/30 overflow-hidden">
        <motion.div
          className={cn('h-full rounded-full', strengthColors[level])}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      <p className="text-[11px] font-medium" style={{ color: strengthColorVars[level] }}>
        {t('auth', 'passwordStrength')}: {t('auth', level)}
      </p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Social Login Buttons
   ═══════════════════════════════════════════════════════════ */

function SocialButtons({ isLogin }: { isLogin: boolean }) {
  const { t } = useTranslation();

  return (
    <>
      {/* Divider */}
      <div className="flex items-center gap-4">
        <Separator className="flex-1 bg-border/30" />
        <span className="text-[11px] text-muted-foreground/40 whitespace-nowrap select-none font-medium">
          {isLogin ? t('auth', 'orLoginWith') : t('auth', 'orRegisterWith')}
        </span>
        <Separator className="flex-1 bg-border/30" />
      </div>

      {/* Social Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className={cn(
            'flex items-center justify-center gap-2.5',
            'h-[46px] rounded-xl',
            'border border-border/25 bg-muted/10',
            'text-[13px] font-medium text-foreground/70',
            'hover:bg-muted/20 hover:border-border/40 hover:text-foreground/90',
            'active:scale-[0.97]',
            'transition-all duration-200',
            'backdrop-blur-sm',
          )}
        >
          <GoogleIcon />
          <span>{t('auth', 'google')}</span>
        </motion.button>
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className={cn(
            'flex items-center justify-center gap-2.5',
            'h-[46px] rounded-xl',
            'border border-border/25 bg-muted/10',
            'text-[13px] font-medium text-foreground/70',
            'hover:bg-muted/20 hover:border-border/40 hover:text-foreground/90',
            'active:scale-[0.97]',
            'transition-all duration-200',
            'backdrop-blur-sm',
          )}
        >
          <AppleIcon />
          <span>{t('auth', 'apple')}</span>
        </motion.button>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════
   Dev Login Buttons (development mode only)
   ═══════════════════════════════════════════════════════════ */

const DEV_ACCOUNTS = [
  { role: 'ADMIN', label: 'Administrator', email: 'admin@zabanyar.com' },
  { role: 'SUPER_ADMIN', label: 'Super Admin', email: 'super@zabanyar.com' },
  { role: 'TUTOR', label: 'Tutor', email: 'tutor@zabanyar.com' },
  { role: 'STUDENT', label: 'Student', email: 'student@zabanyar.com' },
  { role: 'CONTENT_MANAGER', label: 'Content Manager', email: 'content@zabanyar.com' },
  { role: 'SUPPORT', label: 'Support', email: 'support@zabanyar.com' },
  { role: 'ORGANIZATION', label: 'Organization', email: 'org@zabanyar.com' },
] as const;

function isDevMode(): boolean {
  if (typeof window === 'undefined') return false;
  return process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_ALLOW_DEV_LOGIN === 'true';
}

function DevLoginButtons({ onFill }: { onFill: (_email: string, _role: string) => void }) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const devMode = typeof window !== 'undefined' && isDevMode();

  if (!devMode) return null;

  return (
    <div className="mt-5 space-y-2">
      <button
        type="button"
        onClick={() => setExpanded((s) => !s)}
        className="w-full text-[10px] text-muted-foreground/25 hover:text-muted-foreground/50 transition-colors text-center font-medium"
      >
        {t('auth', 'devLogin')}
      </button>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="text-[10px] text-muted-foreground/30 mb-2 text-center">
              {t('auth', 'devLoginDesc')}
            </p>
            <div className="flex flex-wrap gap-1.5 justify-center">
              {DEV_ACCOUNTS.map((acct) => (
                <button
                  key={acct.role}
                  type="button"
                  onClick={() => onFill(acct.email, acct.role)}
                  className={cn(
                    'px-2.5 py-1 text-[10px] rounded-lg',
                    'border border-border/15 bg-muted/5',
                    'text-muted-foreground/40 hover:text-foreground/60',
                    'hover:bg-muted/15 hover:border-border/30',
                    'transition-all duration-150',
                    'font-medium',
                  )}
                >
                  {acct.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Login Form
   ═══════════════════════════════════════════════════════════ */

function LoginForm({
  onSwitchToRegister,
  onForgotPassword,
}: {
  onSwitchToRegister: () => void;
  onForgotPassword: () => void;
}) {
  const { t } = useTranslation();
  const { login } = useAuth();
  const { setView } = useNavigation();
  const [showPass, setShowPass] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    setError(null);
    setPending(true);
    try {
      const result = await login({ email, password, remember });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setView('student-dashboard');
    } finally {
      setPending(false);
    }
  };

  const handleDevFill = useCallback((devEmail: string, _role: string) => {
    setEmail(devEmail);
    setPassword('demo-password');
  }, []);

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Email */}
      <FloatField
        id="login-email"
        name="email"
        type="email"
        dir="ltr"
        label={t('auth', 'email')}
        icon={<Mail className="h-[18px] w-[18px]" />}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
      />

      {/* Password */}
      <div className="space-y-2">
        <FloatField
          id="login-password"
          name="password"
          type={showPass ? 'text' : 'password'}
          dir="ltr"
          label={t('auth', 'password')}
          icon={<Lock className="h-[18px] w-[18px]" />}
          hasToggle
          toggleVisible={showPass}
          onToggle={() => setShowPass((v) => !v)}
          toggleLabel={showPass ? t('auth', 'hidePassword') : t('auth', 'showPassword')}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />

        {/* Remember me & Forgot password */}
        <div className="flex items-center justify-between pe-1">
          <div className="flex items-center gap-2">
            <Checkbox
              id="remember-me"
              checked={remember}
              onCheckedChange={(v) => setRemember(v === true)}
              className="h-4 w-4"
            />
            <Label
              htmlFor="remember-me"
              className="text-xs text-muted-foreground/50 cursor-pointer select-none"
            >
              {t('auth', 'rememberMe')}
            </Label>
          </div>
          <button
            type="button"
            onClick={onForgotPassword}
            className="text-xs font-medium text-primary/60 hover:text-primary/90 transition-colors duration-200"
          >
            {t('auth', 'forgotPassword')}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      )}

      {/* Submit */}
      <div className="pt-1">
        <GradientButton disabled={pending}>
          {pending ? '…' : t('auth', 'loginButton')}
        </GradientButton>
      </div>

      {/* Social */}
      <SocialButtons isLogin />

      {/* Switch link */}
      <p className="text-center text-[13px] text-muted-foreground/50 leading-relaxed">
        {t('auth', 'noAccount')}{' '}
        <Button
          type="button"
          variant="link"
          onClick={onSwitchToRegister}
          className="font-semibold text-primary/70 hover:text-primary h-auto p-0"
        >
          {t('nav', 'register')}
        </Button>
      </p>

      {/* Dev Login */}
      <DevLoginButtons onFill={handleDevFill} />
    </form>
  );
}

/* ═══════════════════════════════════════════════════════════
   Register Form
   ═══════════════════════════════════════════════════════════ */

function RegisterForm({
  onSwitchToLogin,
}: {
  onSwitchToLogin: () => void;
}) {
  const { t } = useTranslation();
  const { register } = useAuth();
  const { setView } = useNavigation();
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const { level: _passStrength } = getPasswordStrength(password);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    setError(null);

    if (!terms) {
      setError(t('auth', 'termsAgree'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('auth', 'passwordMismatch'));
      return;
    }

    setPending(true);
    try {
      const result = await register({
        name,
        email,
        password,
        phone: phone.trim() ? phone.trim() : undefined,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setView('student-dashboard');
    } finally {
      setPending(false);
    }
  };

  const handleDevFill = useCallback((devEmail: string, _role: string) => {
    setName(devEmail.split('@')[0] || 'User');
    setEmail(devEmail.includes('@') ? devEmail : `${devEmail}@zabanyar.com`);
    setPassword('demo-password');
    setConfirmPassword('demo-password');
  }, []);

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
      {/* Full Name */}
      <FloatField
        id="reg-name"
        name="name"
        type="text"
        label={t('auth', 'name')}
        icon={<User className="h-[18px] w-[18px]" />}
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoComplete="name"
      />

      {/* Email */}
      <FloatField
        id="reg-email"
        name="email"
        type="email"
        dir="ltr"
        label={t('auth', 'email')}
        icon={<Mail className="h-[18px] w-[18px]" />}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
      />

      {/* Phone (optional) */}
      <FloatField
        id="reg-phone"
        name="phone"
        type="tel"
        dir="ltr"
        label={t('auth', 'phone')}
        icon={<Phone className="h-[18px] w-[18px]" />}
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        autoComplete="tel"
      />

      {/* Password */}
      <div className="space-y-0">
        <FloatField
          id="reg-password"
          name="password"
          type={showPass ? 'text' : 'password'}
          dir="ltr"
          label={t('auth', 'password')}
          icon={<Lock className="h-[18px] w-[18px]" />}
          hasToggle
          toggleVisible={showPass}
          onToggle={() => setShowPass((v) => !v)}
          toggleLabel={showPass ? t('auth', 'hidePassword') : t('auth', 'showPassword')}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
        />
        <PasswordStrengthBar password={password} />
      </div>

      {/* Confirm Password */}
      <FloatField
        id="reg-confirm-password"
        name="confirmPassword"
        type={showConfirmPass ? 'text' : 'password'}
        dir="ltr"
        label={t('auth', 'confirmPassword')}
        icon={<Lock className="h-[18px] w-[18px]" />}
        hasToggle
        toggleVisible={showConfirmPass}
        onToggle={() => setShowConfirmPass((v) => !v)}
        toggleLabel={showConfirmPass ? t('auth', 'hidePassword') : t('auth', 'showPassword')}
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        autoComplete="new-password"
      />

      {/* Terms */}
      <div className="flex items-start gap-2 pe-1 pt-0.5">
        <Checkbox
          id="terms-agree"
          checked={terms}
          onCheckedChange={(v) => setTerms(v === true)}
          className="h-4 w-4 mt-0.5"
        />
        <Label
          htmlFor="terms-agree"
          className="text-[11px] leading-relaxed text-muted-foreground/45 cursor-pointer select-none"
        >
          {t('auth', 'termsAgree')}
        </Label>
      </div>

      {/* Error */}
      {error && (
        <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      )}

      {/* Submit */}
      <div className="pt-0.5">
        <GradientButton disabled={pending}>
          {pending ? '…' : t('auth', 'registerButton')}
        </GradientButton>
      </div>

      {/* Social */}
      <SocialButtons isLogin={false} />

      {/* Switch link */}
      <p className="text-center text-[13px] text-muted-foreground/50 leading-relaxed">
        {t('auth', 'hasAccount')}{' '}
        <Button
          type="button"
          variant="link"
          onClick={onSwitchToLogin}
          className="font-semibold text-primary/70 hover:text-primary h-auto p-0"
        >
          {t('nav', 'login')}
        </Button>
      </p>

      {/* Dev Login */}
      <DevLoginButtons onFill={handleDevFill} />
    </form>
  );
}

/* ═══════════════════════════════════════════════════════════
   Forgot Password Form
   ═══════════════════════════════════════════════════════════ */

function ForgotPasswordForm({ onBackToLogin }: { onBackToLogin: () => void }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="space-y-5">
      {/* Back Button */}
      <button
        type="button"
        onClick={onBackToLogin}
        className={cn(
          'flex items-center gap-1.5',
          'text-sm text-muted-foreground/50 hover:text-foreground/70',
          'transition-colors duration-200',
          'group',
        )}
      >
        <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180" />
        {t('auth', 'backToLogin')}
      </button>

      <AnimatePresence mode="wait">
        {!sent ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <h2 className="text-xl font-bold text-foreground mb-2">
              {t('auth', 'resetPassword')}
            </h2>
            <p className="text-[13px] leading-relaxed text-muted-foreground/60 mb-6">
              {t('auth', 'resetDescription')}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <FloatField
                id="forgot-email"
                name="email"
                type="email"
                dir="ltr"
                label={t('auth', 'email')}
                icon={<Mail className="h-[18px] w-[18px]" />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
              <div className="pt-1">
                <GradientButton>{t('auth', 'sendResetLink')}</GradientButton>
              </div>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center py-8"
          >
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">
              {t('auth', 'resetSuccessTitle')}
            </h2>
            <p className="text-[13px] leading-relaxed text-muted-foreground/60 max-w-[280px]">
              {t('auth', 'resetSuccessDesc')}
            </p>
            <Button
              type="button"
              variant="link"
              onClick={onBackToLogin}
              className="mt-6 font-semibold text-primary/70 hover:text-primary"
            >
              {t('auth', 'backToLogin')}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Verify Email View
   ═══════════════════════════════════════════════════════════ */

function VerifyEmailView() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center text-center py-12">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
        <Mail className="h-8 w-8 text-primary" />
      </div>
      <h2 className="text-xl font-bold text-foreground mb-2">
        {t('auth', 'resetSuccessTitle')}
      </h2>
      <p className="text-[13px] leading-relaxed text-muted-foreground/60 max-w-[300px]">
        {t('auth', 'resetSuccessDesc')}
      </p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Animated Tab Switcher
   ═══════════════════════════════════════════════════════════ */

function AuthTabSwitcher({
  activeTab,
  onTabChange,
}: {
  activeTab: 'login' | 'register';
  onTabChange: (tab: 'login' | 'register') => void;
}) {
  const { t } = useTranslation();

  return (
    <div className={cn(
      'relative w-full grid grid-cols-2 gap-0.5',
      'rounded-2xl bg-muted/20 dark:bg-muted/10 p-1 h-[52px]',
    )}>
      {/* Sliding indicator */}
      <div
        className={cn(
          'absolute top-1 bottom-1 rounded-xl',
          'bg-background/90 dark:bg-background/60 backdrop-blur-md',
          'shadow-soft',
          'pointer-events-none',
          'transition-[inset-inline-start] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
        )}
        style={{
          width: 'calc(50% - 5px)',
          insetInlineStart: activeTab === 'login' ? '5px' : 'calc(50% + 1px)',
        }}
      />

      <button
        type="button"
        onClick={() => onTabChange('login')}
        className={cn(
          'relative z-10 h-full rounded-xl',
          'text-sm font-medium transition-colors duration-200',
          'select-none',
          activeTab === 'login'
            ? 'text-foreground'
            : 'text-muted-foreground/50 hover:text-muted-foreground/70',
        )}
      >
        {t('nav', 'login')}
      </button>
      <button
        type="button"
        onClick={() => onTabChange('register')}
        className={cn(
          'relative z-10 h-full rounded-xl',
          'text-sm font-medium transition-colors duration-200',
          'select-none',
          activeTab === 'register'
            ? 'text-foreground'
            : 'text-muted-foreground/50 hover:text-muted-foreground/70',
        )}
      >
        {t('nav', 'register')}
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN AUTH PAGE — Full-Screen Split Layout
   ═══════════════════════════════════════════════════════════ */

const authEaseOut: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function AuthPage({ mode }: { mode: 'login' | 'register' | 'forgot-password' | 'verify-email' }) {
  const { setView } = useNavigation();
  const { t } = useTranslation();
  const keyboardOpen = useKeyboardOpen();
  const formRef = useRef<HTMLDivElement>(null);

  // Scroll focused input into view on mobile
  const handleFocus = useCallback((e: React.FocusEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 300);
    }
  }, []);

  // Derive active tab from mode prop
  const isLogin = mode === 'login' || mode === 'forgot-password' || mode === 'verify-email';
  const activeTab = isLogin ? 'login' : 'register';
  const showTabs = mode !== 'forgot-password' && mode !== 'verify-email';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: authEaseOut }}
      className="min-h-dvh flex"
    >
      {/* ─── Showcase Panel (LEFT in LTR / RIGHT in RTL) ─── */}
      <ShowcasePanel />

      {/* ─── Form Panel (RIGHT in LTR / LEFT in RTL) ─── */}
      <div className={cn(
        'flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8 min-h-dvh bg-background',
        keyboardOpen && 'pb-[env(keyboard-inset-height)]',
      )}>
        <div ref={formRef} className="w-full max-w-[440px] mx-auto" onFocus={handleFocus}>
          <AnimatePresence mode="wait">
            {mode === 'forgot-password' ? (
              /* ─── Forgot Password ─── */
              <motion.div
                key="forgot-password"
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.4, ease: authEaseOut }}
              >
                <ForgotPasswordForm onBackToLogin={() => setView('auth-login')} />
              </motion.div>
            ) : mode === 'verify-email' ? (
              /* ─── Verify Email ─── */
              <motion.div
                key="verify-email"
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.4, ease: authEaseOut }}
              >
                <VerifyEmailView />
              </motion.div>
            ) : (
              /* ─── Login / Register ─── */
              <motion.div
                key={isLogin ? 'login-form' : 'register-form'}
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.4, ease: authEaseOut }}
              >
                {/* Header */}
                <div className="mb-7 flex flex-col items-center text-center">
                  {/* Icon */}
                  <div
                    className={cn(
                      'mb-4 flex h-[64px] w-[64px] items-center justify-center',
                      'rounded-2xl',
                      'bg-gradient-to-b from-primary/15 to-primary/5',
                      'dark:from-primary/10 dark:to-primary/3',
                      'shadow-soft',
                    )}
                  >
                    <BookOpen className="h-[28px] w-[28px] text-primary" strokeWidth={1.6} />
                  </div>

                  {/* Title */}
                  <h2 className="text-[22px] font-bold tracking-tight text-foreground leading-tight">
                    {isLogin ? t('auth', 'loginTitle') : t('auth', 'registerTitle')}
                  </h2>

                  {/* Subtitle */}
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground/55 max-w-[300px]">
                    {isLogin ? t('auth', 'loginSubtitle') : t('auth', 'registerSubtitle')}
                  </p>
                </div>

                {/* Tab Switcher */}
                {showTabs && (
                  <AuthTabSwitcher
                    activeTab={activeTab}
                    onTabChange={(tab) => {
                      setView(tab === 'login' ? 'auth-login' : 'auth-register');
                    }}
                  />
                )}

                {/* Form */}
                <div className="mt-6">
                  {isLogin ? (
                    <LoginForm
                      onSwitchToRegister={() => {
                        setView('auth-register');
                      }}
                      onForgotPassword={() => setView('auth-forgot-password')}
                    />
                  ) : (
                    <RegisterForm
                      onSwitchToLogin={() => {
                        setView('auth-login');
                      }}
                    />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}