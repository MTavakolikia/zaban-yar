'use client';

import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValueEvent, useScroll } from 'framer-motion';
import {
  Home,
  Search,
  LayoutDashboard,
  Heart,
  User,
  MoreHorizontal,
  ArrowLeft,
  CreditCard,
  BookOpen,
  Info,
  Phone,
  Settings,
} from 'lucide-react';
import { useNavigation, useAuth, useFavorites, useMobileSearch } from '@/stores';
import { useTranslation } from '@/i18n';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { springSnappy } from '@/lib/animations';
import { BottomSheet, BottomSheetTrigger, BottomSheetContent, BottomSheetTitle } from './bottom-sheet';
import type { AppView } from '@/stores';

/* ═══════════════════════════════════════════════════════════
   Haptic Feedback Helper
   ═══════════════════════════════════════════════════════════ */

function triggerHaptic(pattern: number | number[] = 10) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try { navigator.vibrate(pattern); } catch { /* unsupported */ }
  }
}

/* ═══════════════════════════════════════════════════════════
   More Menu Items
   ═══════════════════════════════════════════════════════════ */

interface MoreMenuItem {
  icon: React.ComponentType<{ className?: string }>;
  labelKey: [string, string];
  /** Section ID to scroll to on landing page */
  sectionId?: string;
  view?: AppView;
}

const moreMenuItems: MoreMenuItem[] = [
  { icon: CreditCard, labelKey: ['nav', 'pricing'], sectionId: 'pricing-section' },
  { icon: BookOpen, labelKey: ['nav', 'blog'], sectionId: 'blog-section' },
  { icon: Info, labelKey: ['nav', 'about'], sectionId: 'hero-section' },
  { icon: Phone, labelKey: ['nav', 'contact'], sectionId: 'cta-section' },
  { icon: Settings, labelKey: ['nav', 'settings'], view: 'landing' },
];

/* ═══════════════════════════════════════════════════════════
   Mobile Bottom Navigation — Premium, Safe-Area Aware
   ═══════════════════════════════════════════════════════════ */

interface NavItem {
  key: string;
  icon: React.ComponentType<{ className?: string }>;
  labelKey: [string, string];
  view: AppView;
  authOnly?: boolean;
  isMore?: boolean;
  isSearch?: boolean;
  isBack?: boolean;
}

const navItems: NavItem[] = [
  { key: 'home', icon: Home, labelKey: ['nav', 'home'], view: 'landing' },
  { key: 'search', icon: Search, labelKey: ['nav', 'search'], view: 'marketplace', isSearch: true },
  { key: 'dashboard', icon: LayoutDashboard, labelKey: ['nav', 'dashboard'], view: 'student-dashboard', authOnly: true },
  { key: 'favorites', icon: Heart, labelKey: ['nav', 'favorites'], view: 'marketplace', authOnly: true },
  { key: 'profile', icon: User, labelKey: ['nav', 'profile'], view: 'auth-login' },
  { key: 'more', icon: MoreHorizontal, labelKey: ['nav', 'more'], view: 'landing', isMore: true },
];

export function MobileBottomNav() {
  const { view, setView, navigateBack, canGoBack } = useNavigation();
  const { isAuthenticated } = useAuth();
  const { tutorIds } = useFavorites();
  const { t } = useTranslation();
  const { resolvedTheme } = useTheme();
  const { open: openSearch } = useMobileSearch();
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- sync mount flag for theme-dependent rendering
  useEffect(() => { setMounted(true); }, []);
  const isDark = mounted ? resolvedTheme === 'dark' : false;

  const activeKey = useMemo(() => {
    if (view === 'landing') return 'home';
    if (view === 'marketplace' || view === 'tutor-detail') return 'search';
    if (view === 'student-dashboard' || view === 'admin-dashboard') return 'dashboard';
    return null;
  }, [view]);

  // Show back button when we have history and not on landing
  const showBack = canGoBack() && view !== 'landing';

  // Dark-mode aware glow color — only compute after mount to avoid SSR mismatch
  // On server, resolvedTheme is undefined, so we default to light theme color
  const glowColor = isDark
    ? 'oklch(0.68 0.18 172 / 12%)'
    : 'oklch(0.48 0.17 172 / 10%)';

  /* ── Scroll-aware hide/show ── */
  const { scrollY } = useScroll();
  const [navVisible, setNavVisible] = useState(true);
  const lastScrollY = useRef(0);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const diff = latest - lastScrollY.current;
    if (Math.abs(diff) < 5) return;
    if (diff > 0 && latest > 80) {
      setNavVisible(false);
    } else {
      setNavVisible(true);
    }
    lastScrollY.current = latest;
  });

  const handleNav = useCallback((item: NavItem) => {
    triggerHaptic();
    if (item.isSearch) {
      openSearch();
      return;
    }
    if (item.authOnly && !isAuthenticated) {
      setView('auth-login');
    } else {
      setView(item.view);
    }
  }, [isAuthenticated, setView, openSearch]);

  const handleBack = useCallback(() => {
    triggerHaptic([5]);
    navigateBack();
  }, [navigateBack]);

  const handleMoreItemClick = useCallback((item: MoreMenuItem) => {
    triggerHaptic();
    if (item.sectionId) {
      // Navigate to landing first if not already there, then scroll to section
      const nav = useNavigation.getState();
      const needsNav = nav.view !== 'landing';
      if (needsNav) {
        setView('landing');
      }
      // Use requestAnimationFrame + setTimeout to ensure DOM is ready after view switch
      const scrollDelay = needsNav ? 350 : 50;
      requestAnimationFrame(() => {
        setTimeout(() => {
          document.getElementById(item.sectionId!)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, scrollDelay);
      });
    } else if (item.view) {
      setView(item.view);
    }
  }, [setView]);

  // Build visible items: replace "home" with "back" when applicable
  const visibleItems = useMemo(() => {
    if (showBack) {
      return navItems.map((item) =>
        item.key === 'home'
          ? { ...item, key: 'back', icon: ArrowLeft, labelKey: ['common', 'back'] as [string, string], isBack: true, isSearch: false }
          : item,
      );
    }
    return navItems;
  }, [showBack]);

  return (
    <motion.nav
      initial={false}
      animate={{ y: navVisible ? 0 : 100, opacity: navVisible ? 1 : 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={cn(
        'fixed bottom-0 inset-x-0 z-50 lg:hidden',
        'pointer-events-none',
      )}
      role="navigation"
      aria-label={t('nav', 'home')}
    >
      <div
        className={cn(
          'pointer-events-auto',
          'glass-strong',
          'border-t border-border/40',
          'mx-auto w-full max-w-lg',
        )}
        style={{ paddingBottom: 'var(--safe-bottom, 0px)' }}
      >
        <div
          className={cn(
            'flex items-center justify-around',
            'h-16',
            'px-1',
          )}
        >
          {visibleItems.map((item) => {
            const isActive = !item.isMore && !item.isBack && activeKey === item.key;
            const Icon = item.icon;
            const showItem = !item.authOnly || isAuthenticated;

            if (!showItem) return null;

            // "More" button uses BottomSheet
            if (item.isMore) {
              return (
                <BottomSheet key={item.key} snapPoints={[0.5, 0.85]}>
                  <BottomSheetTrigger asChild>
                    <button
                      aria-label={t('nav', 'more')}
                      className={cn(
                        'relative flex flex-col items-center justify-center',
                        'min-w-[48px] min-h-[44px] py-1 px-3',
                        'outline-none select-none',
                        'transition-colors duration-200',
                        'text-muted-foreground/60 hover:text-foreground/80',
                        'touch-target',
                      )}
                    >
                      <motion.div
                        className="flex items-center justify-center"
                        whileTap={{ scale: 0.88 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Icon className="h-[20px] w-[20px]" />
                      </motion.div>
                      <span
                        className={cn(
                          'mt-0.5 font-medium leading-tight',
                          'text-[10px] opacity-70',
                        )}
                      >
                        {t(item.labelKey[0], item.labelKey[1])}
                      </span>
                    </button>
                  </BottomSheetTrigger>

                  <BottomSheetContent>
                    <div className="px-5 pb-2">
                      <BottomSheetTitle>{t('nav', 'more')}</BottomSheetTitle>
                    </div>

                    <div className="flex-1 overflow-y-auto scrollbar-smooth px-2 pb-4">
                      <div className="flex flex-col gap-0.5">
                        {moreMenuItems.map((menuItem, idx) => {
                          const MenuIcon = menuItem.icon;
                          return (
                            <motion.button
                              key={menuItem.labelKey[1]}
                              initial={false}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.04, ...springSnappy }}
                              onClick={() => handleMoreItemClick(menuItem)}
                              className={cn(
                                'flex items-center gap-3',
                                'w-full px-4 py-3',
                                'rounded-xl',
                                'text-start',
                                'transition-colors duration-200',
                                'hover:bg-accent/50 active:bg-accent',
                                'text-foreground',
                                'touch-target-lg',
                              )}
                            >
                              <MenuIcon className="h-5 w-5 text-muted-foreground" />
                              <span className="text-sm font-medium">
                                {t(menuItem.labelKey[0], menuItem.labelKey[1])}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  </BottomSheetContent>
                </BottomSheet>
              );
            }

            // Back button
            if (item.isBack) {
              return (
                <button
                  key={item.key}
                  onClick={handleBack}
                  aria-label={t('common', 'back')}
                  className={cn(
                    'relative flex flex-col items-center justify-center',
                    'min-w-[48px] min-h-[44px] py-1 px-3',
                    'outline-none select-none',
                    'transition-colors duration-200',
                    'text-muted-foreground/60 hover:text-foreground/80',
                    'touch-target',
                  )}
                >
                  <motion.div
                    className="relative flex items-center justify-center"
                    whileTap={{ scale: 0.88 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Icon className="h-[20px] w-[20px]" />
                  </motion.div>
                  <span
                    className={cn(
                      'mt-0.5 font-medium leading-tight',
                      'text-[10px] opacity-70',
                    )}
                  >
                    {t(item.labelKey[0], item.labelKey[1])}
                  </span>
                </button>
              );
            }

            return (
              <button
                key={item.key}
                onClick={() => handleNav(item)}
                aria-label={t(item.labelKey[0], item.labelKey[1])}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative flex flex-col items-center justify-center',
                  'min-w-[48px] min-h-[44px] py-1 px-3',
                  'outline-none select-none',
                  'transition-colors duration-200',
                  'touch-target',
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground/60 hover:text-foreground/80',
                )}
              >
                {/* Background glow behind active item — dark mode aware */}
                <AnimatePresence>
                  {isActive && (
                    <motion.span
                      layoutId="bottom-nav-glow"
                      className="absolute inset-x-0 top-0 bottom-0 rounded-full"
                      style={{ background: glowColor }}
                      initial={false}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                </AnimatePresence>

                {/* Active indicator — full-width bottom edge (iOS style) */}
                <AnimatePresence>
                  {isActive && (
                    <motion.span
                      layoutId="bottom-nav-indicator"
                      className="absolute bottom-0 h-[2px] inset-x-1 rounded-full bg-primary"
                      initial={false}
                      animate={{ scaleX: 1, opacity: 1 }}
                      exit={{ scaleX: 0, opacity: 0 }}
                      transition={springSnappy}
                    />
                  )}
                </AnimatePresence>

                {/* Icon with tap animation */}
                <motion.div
                  className="relative flex items-center justify-center"
                  animate={isActive ? { scale: [0.85, 1.1, 1] } : { scale: 1 }}
                  whileTap={{ scale: 0.88 }}
                  transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
                >
                  <Icon className={cn('h-[20px] w-[20px]', isActive && 'stroke-[2.2]')} />

                  {/* Favorites badge */}
                  {item.key === 'favorites' && tutorIds.length > 0 && (
                    <motion.span
                      initial={false}
                      animate={{ scale: 1 }}
                      className={cn(
                        'absolute -top-1.5 -end-2',
                        'flex h-4 min-w-4 items-center justify-center',
                        'rounded-full bg-primary px-1',
                        'text-[9px] font-bold text-primary-foreground',
                      )}
                    >
                      {tutorIds.length}
                    </motion.span>
                  )}
                </motion.div>

                {/* Label — slightly larger on active */}
                <span
                  className={cn(
                    'mt-0.5 font-medium leading-tight',
                    'transition-all duration-200',
                    isActive
                      ? 'text-[11px] opacity-100'
                      : 'text-[10px] opacity-70',
                  )}
                >
                  {t(item.labelKey[0], item.labelKey[1])}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </motion.nav>
  );
}