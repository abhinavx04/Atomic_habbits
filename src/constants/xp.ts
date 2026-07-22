/** XP awarded for completing a single good habit */
export const XP_PER_HABIT = 10;

/** Bonus XP for completing ALL good habits in a single day */
export const XP_ALL_HABITS_BONUS = 25;

/** XP awarded for writing a daily reflection */
export const XP_REFLECTION = 5;

/** XP awarded for maintaining streak (per day) */
export const XP_STREAK_BONUS = 5;

/** Default XP reward for a new habit */
export const DEFAULT_HABIT_XP = 10;

/** Default momentum impact for a good habit */
export const DEFAULT_GOOD_MOMENTUM_IMPACT = 1;

/** Default momentum impact for a bad habit occurrence */
export const DEFAULT_BAD_MOMENTUM_IMPACT = 10;

/**
 * Calculate level from total XP.
 * Formula: floor(sqrt(totalXP / 100)) + 1
 *
 * Level 1: 0 XP
 * Level 2: 100 XP
 * Level 3: 400 XP
 * Level 4: 900 XP
 * Level 5: 1600 XP
 */
export function calculateLevel(totalXP: number): number {
  return Math.floor(Math.sqrt(totalXP / 100)) + 1;
}

/**
 * Calculate XP required for a given level.
 */
export function xpForLevel(level: number): number {
  return Math.pow(level - 1, 2) * 100;
}

/**
 * Calculate XP required for the next level.
 */
export function xpForNextLevel(currentLevel: number): number {
  return xpForLevel(currentLevel + 1);
}

/**
 * Calculate progress percentage toward next level (0-100).
 */
export function levelProgress(totalXP: number): number {
  const level = calculateLevel(totalXP);
  const currentLevelXP = xpForLevel(level);
  const nextLevelXP = xpForLevel(level + 1);
  const range = nextLevelXP - currentLevelXP;

  if (range === 0) return 100;

  return Math.min(((totalXP - currentLevelXP) / range) * 100, 100);
}
