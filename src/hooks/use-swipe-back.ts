'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionValue, useTransform, type MotionValue } from 'framer-motion';
import { useLocaleStore } from '@/stores';
import { useIsMobile } from '@/hooks/use-mobile';

/* ═══════════════════════════════════════════════════════════
   useSwipeBack — Edge-swipe gesture for back navigation
   ═══════════════════════════════════════════════════════════
   - Only activates on touch devices
   - Only from the first 30px of the screen edge
   - RTL: swipe from right edge
   - LTR: swipe from left edge
   - Returns motion values for visual feedback
   ═══════════════════════════════════════════════════════════ */

interface SwipeBackReturn {
  /** Motion value for translateX — apply to the view container */
  x: MotionValue<number>;
  /** Motion value for opacity — fades the view as it's dragged */
  opacity: MotionValue<number>;
  /** Whether a swipe is actively in progress */
  isSwiping: boolean;
  /** Event handlers to spread on the view container */
  handlers: {
    onTouchStart: (e: React.TouchEvent) => void;
    onTouchMove: (e: React.TouchEvent) => void;
    onTouchEnd: () => void;
  };
  /** Ref to attach to the container being swiped */
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export function useSwipeBack(onBack: () => void): SwipeBackReturn {
  const isMobile = useIsMobile();
  const { direction } = useLocaleStore();

  const x = useMotionValue(0);
  const opacity = useTransform(x, [0, 120], [1, 0.6]);

  const [isSwiping, setIsSwiping] = useState(false);
  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hasMovedRef = useRef(false);

  // Reset animation values
  const reset = useCallback(() => {
    x.set(0);
    setIsSwiping(false);
    startXRef.current = null;
    startYRef.current = null;
    hasMovedRef.current = false;
  }, [x]);

  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (!isMobile) return;

      const touch = e.touches[0];
      const container = containerRef.current;
      if (!container) return;

      const isRtl = direction === 'rtl';
      const clientX = touch.clientX;
      const clientY = touch.clientY;
      const edgeThreshold = 30;

      // RTL: start edge is RIGHT side of screen
      // LTR: start edge is LEFT side of screen
      const isFromEdge = isRtl
        ? clientX > window.innerWidth - edgeThreshold
        : clientX < edgeThreshold;

      if (!isFromEdge) return;

      startXRef.current = clientX;
      startYRef.current = clientY;
      startTimeRef.current = Date.now();
      hasMovedRef.current = false;
    },
    [isMobile, direction],
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!isMobile || startXRef.current === null) return;

      const touch = e.touches[0];
      const deltaX = touch.clientX - startXRef.current;
      const deltaY = Math.abs(touch.clientY - (startYRef.current ?? 0));

      // If the user is scrolling vertically, ignore
      if (!hasMovedRef.current && deltaY > 10) {
        startXRef.current = null;
        return;
      }

      // Only start tracking horizontal movement after 5px threshold
      if (Math.abs(deltaX) < 5) return;

      hasMovedRef.current = true;

      const isRtl = direction === 'rtl';

      if (isRtl) {
        // RTL: swipe from right edge towards LEFT → page translates LEFT
        const progress = Math.max(0, Math.min(-deltaX, 150));
        setIsSwiping(true);
        x.set(-progress);
      } else {
        // LTR: swipe from left edge towards RIGHT → page translates RIGHT
        const progress = Math.max(0, Math.min(deltaX, 150));
        setIsSwiping(true);
        x.set(progress);
      }
    },
    [isMobile, direction, x, setIsSwiping],
  );

  const onTouchEnd = useCallback(() => {
    if (!isMobile) return;

    const elapsed = Date.now() - startTimeRef.current;
    const currentX = x.get();

    // Trigger back if dragged >80px, or >30px quickly (<300ms)
    const shouldGoBack = Math.abs(currentX) > 80 || (Math.abs(currentX) > 30 && elapsed < 300);

    if (shouldGoBack) {
      x.set(0);
      onBack();
    }

    reset();
  }, [isMobile, x, onBack, reset]);

  // Reset on unmount
  useEffect(() => {
    return () => reset();
  }, [reset]);

  return {
    x,
    opacity,
    isSwiping,
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
    },
    containerRef,
  };
}