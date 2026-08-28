/**
 * Centralized Framer Motion Animation Presets
 * Single source of truth — import from here, never duplicate.
 *
 * Usage:
 *   import { fadeIn, fadeUp, staggerContainer, snappySpring, fadeUpItem } from '@/lib/animations';
 *
 * Variant objects (for `variants` prop):  fadeIn, fadeUp, fadeDown, fadeLeft, fadeRight, scaleIn,
 *   stagger, staggerContainer, staggerContainerAnimate, staggerItemAnimate,
 *   staggerContainerInView, fadeUpStaggered, pageTransition,
 *   overlayVariants, contentVariants
 *
 * Factory functions (spread onto motion.div):  fadeUpItem(i), fadeItem(i, opts),
 *   staggerSpringItem(i, opts), cardEntrance(i, opts)
 *
 * Spring configs:  snappySpring, springSnappy, springGentle, springBouncy, springFloat
 *
 * Easing:  easeOutExpo
 */

import type { Variants, Transition } from 'framer-motion';

/* ═══════════════════════════════════════════════════════════
   Easing Curves
   ═══════════════════════════════════════════════════════════ */

/** Premium cubic-bezier ease — used throughout the app */
export const easeOutExpo = [0.22, 1, 0.36, 1] as const;

/* ═══════════════════════════════════════════════════════════
   Spring Configs
   ═══════════════════════════════════════════════════════════ */

export const snappySpring = {
  type: 'spring' as const,
  stiffness: 180,
  damping: 22,
  mass: 0.8,
};

export const springSnappy = {
  type: 'spring' as const,
  stiffness: 400,
  damping: 30,
};

export const springGentle = {
  type: 'spring' as const,
  stiffness: 200,
  damping: 25,
};

export const springBouncy = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 20,
};

export const springFloat = {
  type: 'spring' as const,
  stiffness: 350,
  damping: 25,
  mass: 0.8,
};

/* ═══════════════════════════════════════════════════════════
   Variant Objects (for `variants` prop)
   ═══════════════════════════════════════════════════════════ */

/** Fade from transparent to opaque */
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.6, ease: 'easeOut' as const },
  },
};

/** Fade up with Y translation — for `variants` prop with hidden/visible */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: easeOutExpo },
  },
};

/** Fade down (from above) — for `variants` prop with hidden/visible */
export const fadeDown: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: easeOutExpo },
  },
};

/** Fade in from right — for `variants` prop with hidden/visible */
export const fadeLeft: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.5, ease: easeOutExpo },
  },
};

/** Fade in from left — for `variants` prop with hidden/visible */
export const fadeRight: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.5, ease: easeOutExpo },
  },
};

/** Scale in from slightly smaller */
export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, ease: easeOutExpo },
  },
};

/** Full page transition wrapper */
export const pageTransition: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: easeOutExpo },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.2, ease: 'easeIn' as const },
  },
};

/** Stagger children — pair with fadeUp as child variants */
export const stagger: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
};

/** Stagger container — initial/animate variant (hero, cards) */
export const staggerContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

/** Stagger container using initial/animate instead of hidden/visible */
export const staggerContainerAnimate: Variants = {
  initial: {},
  animate: { transition: { staggerChildren: 0.07 } },
};

/** Single stagger child item — pairs with staggerContainerAnimate (initial/animate keys) */
export const staggerItemAnimate: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: springSnappy },
};

/** Stagger container for whileInView — uses hidden/visible keys */
export const staggerContainerInView: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

/* ═══════════════════════════════════════════════════════════
   Overlay / Modal / Drawer Variants
   ═══════════════════════════════════════════════════════════ */

export const overlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2, ease: easeOutExpo },
  },
  exit: { opacity: 0, transition: { duration: 0.15, ease: 'easeIn' as const } },
};

export const contentVariants: Variants = {
  hidden: { opacity: 0, y: -20, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.3, ease: easeOutExpo },
  },
  exit: { opacity: 0, y: -10, scale: 0.98, transition: { duration: 0.15 } },
};

/* ═══════════════════════════════════════════════════════════
   Hero-specific fadeUp (uses custom function variant)
   ═══════════════════════════════════════════════════════════ */

/** Fade-up with index-based delay — used with `custom={i}` prop */
export const fadeUpStaggered: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      delay: i * 0.12,
      ease: easeOutExpo,
    },
  }),
};

/* ═══════════════════════════════════════════════════════════
   Factory Functions
   ═══════════════════════════════════════════════════════════ */

/**
 * Returns props for a staggered fade-up item (spread onto motion.div).
 * Used with `initial`/`animate` pattern: `<motion.div {...fadeUpItem(2)}>`
 *
 * @param index - Stagger index (controls delay)
 * @param options - Optional overrides for y-offset, duration, stagger interval, and ease
 */
export function fadeUpItem(
  index: number,
  options?: {
    y?: number;
    duration?: number;
    stagger?: number;
    ease?: readonly [number, number, number, number];
  },
) {
  const {
    y = 20,
    duration = 0.4,
    stagger = 0.06,
    ease = easeOutExpo,
  } = options ?? {};

  return {
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration, delay: index * stagger, ease },
  };
}

/**
 * Returns a stagger item using spring physics.
 */
export function staggerSpringItem(
  _index?: number,
  options?: { y?: number; spring?: Transition },
) {
  const {
    y = 20,
    spring = springSnappy,
  } = options ?? {};

  return {
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0, transition: spring },
  };
}

/**
 * Returns a generic stagger item using initial/animate with customizable direction.
 */
export function fadeItem(
  index: number,
  options?: {
    x?: number;
    y?: number;
    duration?: number;
    stagger?: number;
    ease?: readonly [number, number, number, number];
    spring?: Transition;
  },
) {
  const {
    x = 0,
    y = 20,
    duration = 0.4,
    stagger = 0.06,
    ease = easeOutExpo,
    spring,
  } = options ?? {};

  const transition = spring
    ? { ...spring, delay: index * stagger }
    : { duration, delay: index * stagger, ease };

  return {
    initial: { opacity: 0, x, y },
    animate: { opacity: 1, x: 0, y: 0 },
    transition,
  };
}

/**
 * Returns card entrance animation (fade + scale) for tutor cards, etc.
 */
export function cardEntrance(index: number, options?: { y?: number; duration?: number; stagger?: number }) {
  const {
    y = 32,
    duration = 0.55,
    stagger = 0.07,
  } = options ?? {};

  return {
    hidden: { opacity: 0, y, scale: 0.97 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { delay: index * stagger, duration, ease: easeOutExpo },
    },
  };
}
