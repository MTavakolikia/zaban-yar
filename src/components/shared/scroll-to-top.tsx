'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { springSnappy } from '@/lib/animations';

const SHOW_THRESHOLD = 400;
const RING_SIZE = 40;
const RING_STROKE = 2.5;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number>(0);

  const { scrollYProgress } = useScroll();

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setProgress(latest);
  });

  useMotionValueEvent(scrollYProgress, 'change', () => {
    if (typeof window === 'undefined') return;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      setVisible(window.scrollY > SHOW_THRESHOLD);
    });
  });

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.5, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 16 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          transition={springSnappy}
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className={cn(
            'fixed bottom-24 end-4 sm:bottom-8 sm:end-8 z-40',
            'flex items-center justify-center',
            'w-11 h-11 rounded-2xl',
            'glass-strong shadow-elevated',
            'transition-shadow duration-300',
            'hover:shadow-glow',
            'outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
            'cursor-pointer',
            'touch-target',
          )}
        >
          {/* Progress Ring */}
          <svg
            className="absolute inset-0 -rotate-90"
            width={RING_SIZE}
            height={RING_SIZE}
            viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
            aria-hidden="true"
          >
            {/* Track */}
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth={RING_STROKE}
              className="text-primary/10"
            />
            {/* Progress */}
            <motion.circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth={RING_STROKE}
              strokeLinecap="round"
              className="text-primary"
              style={{ strokeDasharray: CIRCUMFERENCE, strokeDashoffset: dashOffset }}
              initial={false}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.15, ease: 'linear' }}
            />
          </svg>

          {/* Arrow Icon */}
          <ArrowUp className="h-[18px] w-[18px] text-foreground/80" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
