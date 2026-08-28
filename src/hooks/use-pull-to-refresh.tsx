'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { cn } from '@/lib/utils';

/* ═══════════════════════════════════════════════════════════
   usePullToRefresh — Native-like pull-to-refresh gesture
   Works on mobile touch devices with RTL support.
   Returns a wrapper component + pull state.
   ═══════════════════════════════════════════════════════════ */

interface PullToRefreshOptions {
  /** Minimum pull distance in px before refresh triggers (default: 80) */
  threshold?: number;
  /** Maximum pull distance in px (default: 140) */
  maxPull?: number;
  /** Refresh callback — called when user releases past threshold */
  onRefresh: () => Promise<void>;
}

interface PullToRefreshReturn {
  /** Wrapper component — wrap your scrollable content */
  PullToRefreshWrapper: React.FC<{ children: React.ReactNode; className?: string }>;
  /** Whether a refresh is currently in progress */
  isRefreshing: boolean;
}

export function usePullToRefresh(options: PullToRefreshOptions): PullToRefreshReturn {
  const { threshold = 80, maxPull = 140, onRefresh } = options;

  const [isRefreshing, setIsRefreshing] = useState(false);
  const startYRef = useRef<number | null>(null);
  const isPullingRef = useRef(false);

  const pullY = useMotionValue(0);
  const opacity = useTransform(pullY, [0, threshold], [0, 1]);
  const scale = useTransform(pullY, [0, maxPull], [0.5, 1]);
  const rotate = useTransform(pullY, [0, maxPull], [0, 360]);

  const resetPull = useCallback(() => {
    animate(pullY, 0, { type: 'spring', stiffness: 300, damping: 30 });
    isPullingRef.current = false;
    startYRef.current = null;
  }, [pullY]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (isRefreshing) return;
    // Only activate at the top of scroll
    const target = e.currentTarget as HTMLElement;
    if (target.scrollTop > 2) return;
    startYRef.current = e.touches[0].clientY;
    isPullingRef.current = true;
  }, [isRefreshing]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isPullingRef.current || startYRef.current === null || isRefreshing) return;
    const target = e.currentTarget as HTMLElement;
    // Don't pull if user has scrolled down
    if (target.scrollTop > 2) {
      resetPull();
      return;
    }
    const diff = e.touches[0].clientY - startYRef.current;
    if (diff <= 0) return;
    // Rubber-band: slow down as user pulls further
    const dampened = Math.min(diff * 0.5, maxPull);
    pullY.set(dampened);
  }, [isRefreshing, pullY, maxPull, resetPull]);

  const handleTouchEnd = useCallback(async () => {
    if (!isPullingRef.current || isRefreshing) {
      resetPull();
      return;
    }
    const currentPull = pullY.get();
    if (currentPull >= threshold) {
      // Trigger refresh
      setIsRefreshing(true);
      // Snap indicator to loading position
      animate(pullY, 60, { type: 'spring', stiffness: 300, damping: 30 });
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
      }
    }
    resetPull();
  }, [isRefreshing, pullY, threshold, onRefresh, resetPull]);

  const PullToRefreshWrapper = useCallback(({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className={cn('relative overflow-hidden', className)}
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      {/* Pull indicator */}
      <motion.div
        className="flex justify-center pt-2 pointer-events-none"
        style={{ height: 40, opacity, translateY: pullY }}
      >
        <motion.div
          className="flex items-center justify-center h-8 w-8 rounded-full bg-primary/10 dark:bg-primary/15"
          style={{ scale }}
        >
          <motion.svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            style={{ rotate }}
            className="text-primary"
          >
            <path
              d="M8 2v8M4 6l4-4 4 4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.svg>
        </motion.div>
      </motion.div>

      {/* Main content — shifts down with pull */}
      <motion.div style={{ y: pullY }}>
        {isRefreshing && (
          <div className="flex justify-center py-2">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="h-5 w-5 rounded-full border-2 border-primary/30 border-t-primary"
            />
          </div>
        )}
        {children}
      </motion.div>
    </div>
  ), [handleTouchStart, handleTouchMove, handleTouchEnd, opacity, pullY, scale, rotate, isRefreshing]);

  return { PullToRefreshWrapper, isRefreshing };
}