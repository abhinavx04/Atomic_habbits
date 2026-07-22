import type { SpringOptions } from "motion";

/** Snappy spring for button presses and card taps */
export const SPRING_SNAPPY: SpringOptions = {
  stiffness: 300,
  damping: 30,
};

/** Gentle spring for page transitions and fades */
export const SPRING_GENTLE: SpringOptions = {
  stiffness: 150,
  damping: 20,
};

/** Needle spring — designed for deliberate overshoot on the speedometer */
export const SPRING_NEEDLE: SpringOptions = {
  stiffness: 120,
  damping: 14,
};

/** Bouncy spring for celebratory moments (level up, all habits done) */
export const SPRING_BOUNCY: SpringOptions = {
  stiffness: 400,
  damping: 10,
};
