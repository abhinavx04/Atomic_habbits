import type { Variants } from "motion/react";
import { SPRING_GENTLE, SPRING_SNAPPY } from "./springs";

/** Fade in from transparent */
export const fadeIn: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { type: "spring", ...SPRING_GENTLE } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

/** Slide up from below with fade */
export const slideUp: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", ...SPRING_GENTLE },
  },
  exit: { opacity: 0, y: 8, transition: { duration: 0.15 } },
};

/** Scale press — used on interactive cards and buttons */
export const scalePress: Variants = {
  initial: { scale: 1 },
  whileTap: { scale: 0.97, transition: { type: "spring", ...SPRING_SNAPPY } },
};

/** Float up for XP gain animations */
export const floatUp: Variants = {
  initial: { opacity: 1, y: 0 },
  animate: {
    opacity: 0,
    y: -40,
    transition: { duration: 1.2, ease: "easeOut" },
  },
};

/** Stagger children — used for lists of habits */
export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.1,
    },
  },
};

/** Individual stagger child */
export const staggerItem: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", ...SPRING_GENTLE },
  },
};

/** Scale in for badges and stamps */
export const scaleIn: Variants = {
  initial: { opacity: 0, scale: 0.5 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", ...SPRING_SNAPPY },
  },
};
