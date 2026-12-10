import type { Transition, Variants } from 'framer-motion';
import { tokens } from './design-tokens';

/**
 * Motion language (The Pass)
 * - press: tactile confirmation for buttons/tiles/chips. Fast spring, small scale.
 * - pop: element enters with confidence (cards, sheets, toasts). Short lift + settle.
 * - glide: layout/value changes that should feel calm (totals, progress, trackers).
 * - ritual: rare peak moments only (welcome, order placed, reward reveal). Slow, theatrical.
 * Rules: motion explains state change or rewards a key action; never blocks ordering;
 * always provide reduced-motion fallback.
 */
type EaseTuple = readonly [number, number, number, number];

const ease = (curve: EaseTuple) => [...curve] as [number, number, number, number];

export const motionDurations = {
  instant: tokens.motion.duration.instant,
  fast: tokens.motion.duration.fast,
  base: tokens.motion.duration.base,
  slow: tokens.motion.duration.slow,
  ritual: tokens.motion.duration.ritual,
} as const;

export const springs = {
  press: {
    type: 'spring',
    stiffness: 520,
    damping: 24,
    mass: 0.6,
  },
  pop: {
    type: 'spring',
    stiffness: 460,
    damping: 18,
    mass: 0.72,
  },
  soft: {
    type: 'spring',
    stiffness: 280,
    damping: 28,
    mass: 0.9,
  },
  glide: {
    type: 'spring',
    stiffness: 180,
    damping: 24,
    mass: 1.05,
  },
  ritual: {
    type: 'spring',
    stiffness: 120,
    damping: 20,
    mass: 1.2,
  },
} satisfies Record<string, Transition>;

export const easeOutExpo = ease(tokens.motion.ease.outExpo);
export const easeInOut = ease(tokens.motion.ease.inOut);
export const easeSnap = ease(tokens.motion.ease.snap);

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.985 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.42, ease: easeOutExpo },
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.985,
    transition: { duration: 0.18, ease: easeInOut },
  },
};

export const enter: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.97, filter: 'blur(8px)' },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: springs.pop,
  },
  exit: {
    opacity: 0,
    y: -12,
    scale: 0.98,
    filter: 'blur(6px)',
    transition: { duration: 0.18, ease: easeInOut },
  },
};

export const stagger: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: tokens.motion.stagger.base,
      delayChildren: tokens.motion.stagger.tight,
    },
  },
};

export const ritualReveal: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: tokens.motion.stagger.ritual,
      delayChildren: 0.15,
    },
  },
};

export const pressable = {
  whileTap: { scale: 0.96 },
  whileHover: { y: -2, scale: 1.015 },
  transition: springs.press,
} as const;

export const reduceSafeTransition = (reduced: boolean | null): Transition | undefined =>
  reduced ? { duration: 0.01 } : undefined;

export const safeVariants = (reduced: boolean | null, variants: Variants): Variants =>
  reduced ? {} : variants;

export const modalBackdrop = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
} as const;

export const sheetFromBottom = (reduced: boolean | null) =>
  reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { y: '100%', opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { y: '100%', opacity: 0 },
      };
