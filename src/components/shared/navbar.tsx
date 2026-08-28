'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Globe,
  Moon,
  Sun,
  Bell,
  Heart,
  LayoutDashboard,
  LogIn,
  Menu,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  useNavigation,
  useAuth,
  useLocaleStore,
  useFavorites,
} from '@/stores';
import { useTranslation, setLocale as setI18nLocale } from '@/i18n';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';

/* ═══════════════════════════════════════════════════════════════
   Animation Variants — Spring-based, Linear/Arc inspired
   ═══════════════════════════════════════════════════════════════ */

const headerVariants = {
  hidden: { y: -20, opacity: 0, filter: 'blur(8px)' },
  visible: {
    y: 0,
    opacity: 1,
    filter: 'blur(0px)',
    transition: {
      type: 'spring' as const,
      stiffness: 120,
      damping: 24,
      mass: 0.8,
    },
  },
  exit: {
    y: -20,
    opacity: 0,
    filter: 'blur(8px)',
    transition: { duration: 0.2, ease: 'easeIn' as const },
  },
};

const navItemVariants = {
  hidden: { opacity: 0, y: -6 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.08 + i * 0.04,
      duration: 0.35,
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
    },
  }),
};

const indicatorVariants = {
  hidden: { scaleX: 0, opacity: 0 },
  visible: {
    scaleX: 1,
    opacity: 1,
    transition: { type: 'spring' as const, stiffness: 300, damping: 30 },
  },
  exit: {
    scaleX: 0,
    opacity: 0,
    transition: { duration: 0.15 },
  },
};

const sheetItemVariants = {
  hidden: { opacity: 0, x: 12 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: 0.05 + i * 0.04,
      type: 'spring' as const,
      stiffness: 200,
      damping: 25,
    },
  }),
};

/* ═══════════════════════════════════════════════════════════════
   Navbar Component
   ═══════════════════════════════════════════════════════════════ */

export function Navbar() {
  const { t, localeNames } = useTranslation();
  const { view, setView } = useNavigation();
  const { isAuthenticated, user } = useAuth();
  const { locale: storeLocale, setLocale } = useLocaleStore();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { tutorIds } = useFavorites();

  // Avoid hydration mismatch for theme
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMounted(true); }, []);
  const resolvedTheme = mounted ? (theme ?? 'light') : 'light';

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hasNotifications] = useState(true);

  /* ─── Scroll Detection ────────────────────────────────────── */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ─── Helpers ─────────────────────────────────────────────── */
  const toggleTheme = useCallback(
    () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark'),
    [resolvedTheme, setTheme],
  );

  const cycleLocale = useCallback(() => {
    const next = storeLocale === 'fa' ? 'en' : 'fa';
    setLocale(next);
    setI18nLocale(next);
  }, [storeLocale, setLocale]);

  /* ─── Nav Items ───────────────────────────────────────────── */
  const navItems = [
    { key: 'home', label: t('nav', 'home'), view: 'landing' as const, href: '/' },
    {
      key: 'tutors',
      label: t('nav', 'tutors'),
      view: 'marketplace' as const,
      href: '/find-tutor',
    },
    {
      key: 'pricing',
      label: t('nav', 'pricing'),
      view: 'landing' as const,
      href: '/pricing',
    },
    { key: 'blog', label: t('nav', 'blog'), view: 'landing' as const, href: '/blog' },
  ];

  const brandName = t('brand', 'name');

  /* ─── Nav Click Handler ────────────────────────────────── */
  const handleNavClick = useCallback(
    (key: string, targetView: string) => {
      const item = navItems.find((n) => n.key === key);
      if (!item) return;

      // External pages — full navigation via Next.js
      if (item.href && item.href !== '/') {
        window.location.href = item.href;
        return;
      }

      // Home — switch to landing view
      setView(targetView as 'landing' | 'marketplace');
    },
    [navItems, setView],
  );

  /* ─── Active Check — Only ONE item active ────────────────── */
  const activeKey = (() => {
    if (view === 'marketplace' || view === 'tutor-detail') return 'tutors';
    if (view === 'landing') return 'home';
    return null; // pricing/blog scroll to section, no active highlight
  })();

  const isActive = (key: string) => activeKey === key;

  /* ═══════════════════════════════════════════════════════════
     Render
     ═══════════════════════════════════════════════════════════ */
  return (
    <AnimatePresence mode="wait">
      <motion.header
        key="navbar"
        variants={headerVariants}
        initial={false}
        animate="visible"
        exit="exit"
        className={cn(
          'sticky top-0 z-50 w-full transition-all duration-500 ease-out',
          scrolled
            ? 'glass-strong shadow-elevated'
            : 'glass-ultra',
        )}
      >
        {/* ─── Inner Container ─────────────────────────────────── */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-[60px] items-center justify-between gap-2">
            {/* ─── Logo ─────────────────────────────────────────── */}
            <motion.button
              onClick={() => setView('landing')}
              className="group relative flex items-center gap-2.5 shrink-0 outline-none"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {/* Logo Mark */}
              <div
                className={cn(
                  'relative flex h-9 w-9 items-center justify-center rounded-2xl',
                  'bg-gradient-to-br from-primary via-primary/90 to-accent',
                  'shadow-sm transition-shadow duration-300',
                  'group-hover:shadow-glow',
                )}
              >
                <span className="text-sm font-bold tracking-tight text-primary-foreground select-none">
                  ZY
                </span>
                {/* Subtle shine overlay */}
                <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent" />
              </div>

              {/* Brand Name */}
              <span
                className={cn(
                  'hidden text-[17px] font-semibold tracking-tight sm:block',
                  'text-foreground/90 transition-colors duration-200',
                  'group-hover:text-foreground',
                )}
              >
                {brandName}
              </span>
            </motion.button>

            {/* ─── Desktop Navigation ───────────────────────────── */}
            <nav className="hidden items-center gap-0.5 lg:flex">
              {navItems.map((item, i) => {
                const active = isActive(item.key);
                return (
                  <motion.button
                    key={item.key}
                    custom={i}
                    variants={navItemVariants}
                    initial={false}
                    animate="visible"
                    onClick={() => handleNavClick(item.key, item.view)}
                    className={cn(
                      'relative px-3.5 py-2 text-[13px] font-medium tracking-wide outline-none',
                      'transition-colors duration-200',
                      active
                        ? 'text-foreground'
                        : 'text-muted-foreground hover:text-foreground/80',
                    )}
                  >
                    {item.label}

                    {/* Active indicator — only ONE active at a time */}
                    <AnimatePresence>
                      {active && (
                        <motion.span
                          variants={indicatorVariants}
                          initial={false}
                          animate="visible"
                          exit="exit"
                          className="absolute bottom-[3px] inset-inline-start-1/2 h-[2px] w-4 -translate-x-1/2 rounded-full bg-primary"
                          style={{ transformOrigin: 'center' }}
                        />
                      )}
                    </AnimatePresence>
                  </motion.button>
                );
              })}
            </nav>

            {/* ─── Actions ──────────────────────────────────────── */}
            <div className="flex items-center gap-0.5">
              {/* Search — hidden below sm */}
              <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                className="hidden sm:block"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setView('marketplace')}
                  className="relative h-10 w-10 rounded-xl text-muted-foreground hover:text-foreground touch-target"
                >
                  <Search className="h-[16px] w-[16px]" />
                </Button>
              </motion.div>

              {/* Locale Toggle */}
              <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={cycleLocale}
                  className="hidden h-9 gap-1.5 rounded-xl px-2.5 text-[13px] font-medium text-muted-foreground hover:text-foreground sm:flex"
                >
                  <Globe className="h-[15px] w-[15px]" />
                  <span>{localeNames[storeLocale]}</span>
                </Button>
              </motion.div>

              {/* Theme Toggle — Sun/Moon transition */}
              <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  className="relative h-10 w-10 rounded-xl text-muted-foreground hover:text-foreground touch-target"
                  aria-label={t('ui', 'toggleTheme')}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {resolvedTheme === 'dark' ? (
                      <motion.div
                        key="moon"
                        initial={false}
                        animate={{ rotate: 0, scale: 1, opacity: 1 }}
                        exit={{ rotate: 90, scale: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className="flex items-center justify-center"
                      >
                        <Moon className="h-[16px] w-[16px]" />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="sun"
                        initial={false}
                        animate={{ rotate: 0, scale: 1, opacity: 1 }}
                        exit={{ rotate: -90, scale: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className="flex items-center justify-center"
                      >
                        <Sun className="h-[16px] w-[16px]" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Button>
              </motion.div>

              {/* Favorites — authenticated only */}
              {isAuthenticated && (
                <motion.div
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setView('marketplace')}
                    className="relative h-10 w-10 rounded-xl text-muted-foreground hover:text-foreground touch-target"
                  >
                    <Heart className="h-[16px] w-[16px]" />
                    {tutorIds.length > 0 && (
                      <motion.span
                        initial={false}
                        animate={{ scale: 1 }}
                        className="absolute top-1 end-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground"
                      >
                        {tutorIds.length}
                      </motion.span>
                    )}
                  </Button>
                </motion.div>
              )}

              {/* Notifications — authenticated only */}
              {isAuthenticated && (
                <motion.div
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative h-10 w-10 rounded-xl text-muted-foreground hover:text-foreground touch-target"
                  >
                    <Bell className="h-[16px] w-[16px]" />
                    {hasNotifications && (
                      <span
                        className={cn(
                          'absolute top-1.5 end-1.5 h-2 w-2 rounded-full bg-primary',
                          'animate-pulse-glow',
                          'shadow-[0_0_6px_2px_oklch(0.52_0.18_172/0.5)]',
                          'dark:shadow-[0_0_6px_2px_oklch(0.68_0.18_172/0.4)]',
                        )}
                      />
                    )}
                  </Button>
                </motion.div>
              )}

              {/* ─── Auth Buttons (Desktop) ────────────────────── */}
              {!isAuthenticated ? (
                <div className="ms-1 hidden items-center gap-1.5 sm:flex">
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setView('auth-login')}
                      className="h-9 px-3.5 text-[13px] font-medium text-muted-foreground hover:text-foreground"
                    >
                      {t('nav', 'login')}
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Button
                      size="sm"
                      onClick={() => setView('auth-register')}
                      className={cn(
                        'h-9 px-4 text-[13px] font-semibold',
                        'bg-gradient-to-r from-primary to-primary/80',
                        'text-primary-foreground shadow-sm',
                        'hover:shadow-glow hover:brightness-110',
                        'transition-shadow duration-300',
                      )}
                    >
                      {t('nav', 'register')}
                    </Button>
                  </motion.div>
                </div>
              ) : (
                <div className="ms-1 hidden items-center gap-1.5 sm:flex">
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setView('student-dashboard')}
                      className="h-9 gap-1.5 px-3 text-[13px] font-medium text-muted-foreground hover:text-foreground"
                    >
                      <LayoutDashboard className="h-[14px] w-[14px]" />
                      <span className="hidden lg:inline">
                        {t('nav', 'dashboard')}
                      </span>
                    </Button>
                  </motion.div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <motion.button
                        whileHover={{ scale: 1.06 }}
                        whileTap={{ scale: 0.95 }}
                        className="relative h-9 w-9 rounded-full outline-none ring-2 ring-transparent transition-ring duration-200 hover:ring-primary/20 focus-visible:ring-primary/40"
                      >
                        <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-primary/15 to-accent/10 text-primary">
                          <span className="text-xs font-bold">
                            {user?.name?.charAt(0) ?? 'U'}
                          </span>
                        </div>
                      </motion.button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-52 rounded-xl p-1.5"
                    >
                      {user?.name && (
                        <>
                          <div className="px-2.5 py-2">
                            <p className="text-sm font-medium text-foreground">
                              {user.name}
                            </p>
                            {user.email && (
                              <p className="mt-0.5 text-xs text-muted-foreground truncate">
                                {user.email}
                              </p>
                            )}
                          </div>
                          <DropdownMenuSeparator className="my-1" />
                        </>
                      )}
                      <DropdownMenuItem
                        onClick={() => setView('student-dashboard')}
                        className="rounded-lg px-2.5 py-2 text-sm"
                      >
                        <LayoutDashboard className="me-2 h-4 w-4" />
                        {t('nav', 'dashboard')}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setView('auth-login')}
                        className="rounded-lg px-2.5 py-2 text-sm"
                      >
                        <LogIn className="me-2 h-4 w-4" />
                        {t('nav', 'login')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}

              {/* ─── Mobile Hamburger ──────────────────────────── */}
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <motion.div
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    className="lg:hidden"
                  >
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-10 w-10 rounded-xl text-muted-foreground hover:text-foreground touch-target"
                      aria-label={t('ui', 'openMenu')}
                    >
                      <Menu className="h-[18px] w-[18px]" />
                    </Button>
                  </motion.div>
                </SheetTrigger>

                <SheetContent
                  side={storeLocale === 'fa' ? 'right' : 'left'}
                  className={cn(
                    'w-[300px] sm:w-[340px] gap-0 border-0 p-0',
                    'glass-strong',
                  )}
                >
                  {/* Sheet Header */}
                  <SheetHeader className="px-6 pt-8 pb-4">
                    <SheetTitle className="text-base font-semibold text-foreground">
                      {t('ui', 'menu')}
                    </SheetTitle>
                  </SheetHeader>

                  {/* Sheet Nav Items */}
                  <nav className="flex flex-col gap-0.5 px-3">
                    {navItems.map((item, i) => {
                      const active = isActive(item.key);
                      return (
                        <motion.button
                          key={item.key}
                          custom={i}
                          variants={sheetItemVariants}
                          initial={false}
                          animate="visible"
                          onClick={() => {
                            handleNavClick(item.key, item.view);
                            setMobileOpen(false);
                          }}
                          className={cn(
                            'relative flex items-center rounded-xl px-4 py-3.5 text-start outline-none',
                            'text-[14px] font-medium transition-colors duration-150',
                            active
                              ? 'text-foreground bg-primary/5'
                              : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground',
                          )}
                        >
                          {item.label}
                          {active && (
                            <span className="absolute start-3 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-primary" />
                          )}
                        </motion.button>
                      );
                    })}

                    {/* Favorites in mobile */}
                    {isAuthenticated && (
                      <motion.button
                        custom={navItems.length}
                        variants={sheetItemVariants}
                        initial={false}
                        animate="visible"
                        onClick={() => {
                          setView('marketplace');
                          setMobileOpen(false);
                        }}
                        className="flex items-center gap-2.5 rounded-xl px-4 py-3.5 text-start text-[14px] font-medium text-muted-foreground outline-none transition-colors hover:bg-accent/50 hover:text-foreground"
                      >
                        <Heart className="h-4 w-4" />
                        {t('nav', 'favorites')}
                        {tutorIds.length > 0 && (
                          <Badge
                            variant="secondary"
                            className="ms-auto h-5 min-w-5 px-1.5 text-[10px] font-semibold"
                          >
                            {tutorIds.length}
                          </Badge>
                        )}
                      </motion.button>
                    )}
                  </nav>

                  {/* Sheet Divider */}
                  <div className="mx-6 my-3 h-px bg-border/60" />

                  {/* Sheet Footer — Auth / Actions */}
                  <SheetFooter className="flex flex-col gap-2.5 px-4 pb-8">
                    {!isAuthenticated ? (
                      <>
                        <Button
                          variant="ghost"
                          className="h-12 w-full justify-center rounded-xl text-[14px] font-medium text-foreground"
                          onClick={() => {
                            setView('auth-login');
                            setMobileOpen(false);
                          }}
                        >
                          {t('nav', 'login')}
                        </Button>
                        <Button
                          className={cn(
                            'h-12 w-full justify-center rounded-xl text-[14px] font-semibold',
                            'bg-gradient-to-r from-primary to-primary/80',
                            'text-primary-foreground shadow-sm',
                          )}
                          onClick={() => {
                            setView('auth-register');
                            setMobileOpen(false);
                          }}
                        >
                          {t('nav', 'register')}
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="ghost"
                        className="h-12 w-full justify-center gap-2 rounded-xl text-[14px] font-medium text-foreground"
                        onClick={() => {
                          setView('student-dashboard');
                          setMobileOpen(false);
                        }}
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        {t('nav', 'dashboard')}
                      </Button>
                    )}

                    {/* Bottom utility row */}
                    <div className="flex items-center justify-center gap-1 pt-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={cycleLocale}
                        className="h-8 gap-1.5 rounded-lg px-2.5 text-[12px] text-muted-foreground"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        {localeNames[storeLocale]}
                      </Button>
                      <div className="h-4 w-px bg-border/50" />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={toggleTheme}
                        className="h-8 gap-1.5 rounded-lg px-2.5 text-[12px] text-muted-foreground"
                      >
                        {resolvedTheme === 'dark' ? (
                          <Sun className="h-3.5 w-3.5" />
                        ) : (
                          <Moon className="h-3.5 w-3.5" />
                        )}
                        {theme === 'dark'
                          ? t('ui', 'light')
                          : t('ui', 'dark')}
                      </Button>
                    </div>
                  </SheetFooter>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>

        {/* ─── Bottom border accent on scroll ────────────────── */}
        <motion.div
          className="h-px w-full"
          initial={false}
          animate={{ scaleX: scrolled ? 1 : 0 }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, color-mix(in oklch, var(--primary) 20%, transparent) 30%, color-mix(in oklch, var(--primary) 10%, transparent) 70%, transparent 100%)',
          }}
        />
      </motion.header>
    </AnimatePresence>
  );
}