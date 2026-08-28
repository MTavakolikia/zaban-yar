'use client';

import { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigation, useLocaleStore } from '@/stores';
import { useSwipeBack } from '@/hooks/use-swipe-back';

// Landing Sections — eager (most common first load)
import { HeroSection } from '@/components/landing/hero-section';
import { LanguagesSection } from '@/components/landing/languages-section';
import { CategoriesSection } from '@/components/landing/categories-section';
import { FeaturedTutorsSection } from '@/components/landing/featured-tutors-section';
import { HowItWorksSection } from '@/components/landing/how-it-works-section';
import { ReviewsSection } from '@/components/landing/reviews-section';
import { PricingSection } from '@/components/landing/pricing-section';
import { AISection } from '@/components/landing/ai-section';
import { FAQSection } from '@/components/landing/faq-section';
import { BlogSection } from '@/components/landing/blog-section';
import { CTASection } from '@/components/landing/cta-section';

// Auth — eager (common entry point)
import { AuthPage } from '@/components/auth/auth-page';

// Shared — eager (lightweight)
import { NotFoundView } from '@/components/shared/not-found-view';

// Heavy views — lazy loaded (code-split into separate chunks)
const MarketplaceView = lazy(() =>
  import('@/components/marketplace/marketplace-view').then(m => ({ default: m.MarketplaceView }))
);
const TutorDetailView = lazy(() =>
  import('@/components/marketplace/tutor-detail-view').then(m => ({ default: m.TutorDetailView }))
);
const StudentDashboardView = lazy(() =>
  import('@/components/dashboard/student-dashboard-view').then(m => ({ default: m.StudentDashboardView }))
);
const AdminDashboardView = lazy(() =>
  import('@/components/dashboard/admin-dashboard-view').then(m => ({ default: m.AdminDashboardView }))
);
const DesignSystemManager = lazy(() =>
  import('@/components/admin/design-system-manager').then(m => ({ default: m.DesignSystemManager }))
);

// Minimal loading fallback for Suspense
function ViewLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}

function LandingPage() {
  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <HeroSection />
      <LanguagesSection />
      <CategoriesSection />
      <FeaturedTutorsSection />
      <HowItWorksSection />
      <AISection />
      <ReviewsSection />
      <PricingSection />
      <BlogSection />
      <FAQSection />
      <CTASection />
    </motion.div>
  );
}

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export default function Home() {
  const { view, navigateBack, canGoBack } = useNavigation();
  const { locale } = useLocaleStore();

  // Scroll to top on view change — prevents stale scroll position
  useEffect(() => {
    if (view !== 'landing') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [view]);

  // Swipe-back gesture for mobile
  const { x: swipeX, opacity: swipeOpacity, handlers: swipeHandlers, containerRef: swipeRef } = useSwipeBack(() => {
    navigateBack();
  });

  // Only enable swipe-back when there's history and not on landing
  const enableSwipe = canGoBack() && view !== 'landing';

  // Auth pages render independently (no AnimatePresence wrapper, no Navbar/Footer)
  if (view === 'auth-login') {
    return <AuthPage mode="login" />;
  }
  if (view === 'auth-register') {
    return <AuthPage mode="register" />;
  }
  if (view === 'auth-forgot-password') {
    return <AuthPage mode="forgot-password" />;
  }
  if (view === 'auth-verify-email') {
    return <AuthPage mode="verify-email" />;
  }

  return (
    <motion.div
      ref={enableSwipe ? swipeRef : undefined}
      {...(enableSwipe ? swipeHandlers : {})}
      style={enableSwipe ? { x: swipeX, opacity: swipeOpacity } : undefined}
    >
      <AnimatePresence mode="wait">
        {view === 'landing' && (
          <motion.div key={`landing-${locale}`} variants={pageVariants} initial={false} animate="animate" exit="exit" transition={{ duration: 0.25 }}>
            <LandingPage />
          </motion.div>
        )}
        {view === 'marketplace' && (
          <motion.div key="marketplace" variants={pageVariants} initial={false} animate="animate" exit="exit" transition={{ duration: 0.25 }}>
            <Suspense fallback={<ViewLoader />}>
              <MarketplaceView />
            </Suspense>
          </motion.div>
        )}
        {view === 'tutor-detail' && (
          <motion.div key="tutor-detail" variants={pageVariants} initial={false} animate="animate" exit="exit" transition={{ duration: 0.25 }}>
            <Suspense fallback={<ViewLoader />}>
              <TutorDetailView />
            </Suspense>
          </motion.div>
        )}
        {view === 'student-dashboard' && (
          <motion.div key="student-dashboard" variants={pageVariants} initial={false} animate="animate" exit="exit" transition={{ duration: 0.25 }}>
            <Suspense fallback={<ViewLoader />}>
              <StudentDashboardView />
            </Suspense>
          </motion.div>
        )}
        {view === 'admin-dashboard' && (
          <motion.div key="admin-dashboard" variants={pageVariants} initial={false} animate="animate" exit="exit" transition={{ duration: 0.25 }}>
            <Suspense fallback={<ViewLoader />}>
              <AdminDashboardView />
            </Suspense>
          </motion.div>
        )}
        {view === 'designSystem' && (
          <motion.div key="designSystem" variants={pageVariants} initial={false} animate="animate" exit="exit" transition={{ duration: 0.25 }}>
            <Suspense fallback={<ViewLoader />}>
              <DesignSystemManager />
            </Suspense>
          </motion.div>
        )}
        {/* Fallback — unmatched view shows 404 */}
        {!['landing', 'marketplace', 'tutor-detail', 'student-dashboard', 'admin-dashboard', 'designSystem'].includes(view) && (
          <motion.div key="not-found" variants={pageVariants} initial={false} animate="animate" exit="exit" transition={{ duration: 0.25 }}>
            <NotFoundView />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}