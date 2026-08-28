'use client';

import { ReactNode, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from './navbar';
import { Footer } from './footer';
import { MobileBottomNav } from './mobile-bottom-nav';
import { MobileSearchOverlay } from './mobile-search-overlay';
import { ScrollToTop } from './scroll-to-top';
import { useLocaleStore, useNavigation } from '@/stores';
import { useIsMobile } from '@/hooks/use-mobile';
import { useKeyboardOpen } from '@/hooks/use-keyboard-open';

/* ═══════════════════════════════════════════════════════════
   App Shell — Keyboard-aware, Safe-area aware
   ═══════════════════════════════════════════════════════════ */

export function AppShell({ children }: { children: ReactNode }) {
  const { locale, direction } = useLocaleStore();
  const { view } = useNavigation();
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const keyboardOpen = useKeyboardOpen();

  const isAuthView = view.startsWith('auth-');
  const isDashboardView = view === 'student-dashboard' || view === 'admin-dashboard';
  const isCmsDashboard = pathname.startsWith('/dashboard');
  const isFullscreenView = isAuthView || isDashboardView || isCmsDashboard;

  useEffect(() => {
    document.documentElement.dir = direction;
    document.documentElement.lang = locale;
  }, [locale, direction]);

  // When keyboard is open on mobile, hide bottom nav and footer
  const showMobileBottomNav = !isFullscreenView && !keyboardOpen;
  const showFooter = !isFullscreenView && !(isMobile && keyboardOpen);

  // Dynamic bottom padding: accounts for bottom nav (h-16 = 4rem) + safe area
  const mainBottomPadding = isFullscreenView
    ? 0
    : isMobile && !keyboardOpen
      ? 'calc(4rem + var(--safe-bottom, 0px) + 0.25rem)'
      : 'var(--safe-bottom, 0px)';

  return (
    <div
      className="flex flex-col"
      style={{
        minHeight: 'var(--app-height)',
        // Adjust height when keyboard is open
        ...(isMobile && keyboardOpen
          ? { height: 'var(--app-height)', overflow: 'hidden' }
          : {}),
      }}
    >
      {!isFullscreenView && <Navbar />}
      <main
        className="flex-1 transition-[padding] duration-200 ease-out"
        style={{
          paddingBottom: mainBottomPadding,
          paddingTop: isFullscreenView ? 0 : 'var(--safe-top, 0px)',
        }}
      >
        {children}
      </main>
      {showFooter && <Footer />}
      {showMobileBottomNav && <MobileBottomNav />}
      <MobileSearchOverlay />
      {!isFullscreenView && <ScrollToTop />}
    </div>
  );
}
