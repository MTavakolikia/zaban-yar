'use client';

import { useState, useEffect } from 'react';

/**
 * Detects whether the virtual keyboard is open on mobile devices
 * using the Visual Viewport API. Returns true when the viewport
 * height is less than 85% of the window inner height, which
 * reliably indicates an on-screen keyboard is visible.
 *
 * Used by AppShell to hide bottom nav/footer, and by auth forms
 * to adjust layout when the keyboard is open.
 */
export function useKeyboardOpen(): boolean {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const vv = window.visualViewport;
    if (!vv) return;

    const onResize = () => {
      setIsOpen(vv.height < window.innerHeight * 0.85);
    };

    vv.addEventListener('resize', onResize);
    // Check initial state
    onResize();

    return () => vv.removeEventListener('resize', onResize);
  }, []);

  return isOpen;
}