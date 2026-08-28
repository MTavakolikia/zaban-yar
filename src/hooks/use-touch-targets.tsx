'use client';

import React, { forwardRef, useCallback, useRef } from 'react';
import { cn } from '@/lib/utils';

/* ═══════════════════════════════════════════════════════════
   Touch Target Utilities
   Ensures minimum 44x44px (Apple HIG) / 48x48dp (Material)
   touch targets by adding invisible padding.
   ═══════════════════════════════════════════════════════════ */

/**
 * A wrapper component that ensures children have at least
 * the minimum touch target size. If the child is smaller,
 * invisible padding is added around it.
 */
interface TouchTargetProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** Minimum size in pixels (default: 44 for Apple HIG) */
  minSize?: 44 | 48;
}

export const TouchTarget = forwardRef<HTMLDivElement, TouchTargetProps>(
  ({ children, minSize = 44, className, ...rest }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center',
          minSize === 48 ? 'touch-target-lg' : 'touch-target',
          className,
        )}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

TouchTarget.displayName = 'TouchTarget';

/* ── Hook: useTouchTarget ── */

interface TouchTargetStyle {
  minHeight: number;
  minWidth: number;
  display: string;
  alignItems: string;
  justifyContent: string;
}

/**
 * Hook that returns a style object ensuring minimum touch target size.
 * Apply the returned style to an interactive element to guarantee
 * it meets the minimum 44px/48px touch target requirement.
 */
export function useTouchTarget(
  minSize: 44 | 48 = 44,
): {
  style: TouchTargetStyle;
  ref: React.RefCallback<HTMLElement>;
} {
  const elementRef = useRef<HTMLElement | null>(null);

  const setRef = useCallback((node: HTMLElement | null) => {
    elementRef.current = node;
  }, []);

  const style: TouchTargetStyle = {
    minHeight: minSize,
    minWidth: minSize,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  return { style, ref: setRef };
}