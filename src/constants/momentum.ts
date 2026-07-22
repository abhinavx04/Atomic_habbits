/** Minimum momentum value */
export const MOMENTUM_MIN = 0;

/** Maximum momentum value */
export const MOMENTUM_MAX = 100;

/** Momentum penalty per bad habit occurrence */
export const BAD_HABIT_MOMENTUM_PENALTY = 10;

/**
 * Calculate momentum from completed habits and bad habit occurrences.
 *
 * baseMomentum = (completedGoodHabits / totalGoodHabits) × 100
 * penalty = totalBadOccurrences × BAD_HABIT_MOMENTUM_PENALTY
 * momentum = clamp(baseMomentum - penalty, 0, 100)
 */
export function calculateMomentum(
  completedGoodHabits: number,
  totalGoodHabits: number,
  totalBadOccurrences: number,
): number {
  if (totalGoodHabits === 0) {
    return Math.max(
      MOMENTUM_MIN,
      MOMENTUM_MAX - totalBadOccurrences * BAD_HABIT_MOMENTUM_PENALTY,
    );
  }

  const baseMomentum =
    (completedGoodHabits / totalGoodHabits) * MOMENTUM_MAX;
  const penalty = totalBadOccurrences * BAD_HABIT_MOMENTUM_PENALTY;

  return Math.round(
    Math.max(MOMENTUM_MIN, Math.min(MOMENTUM_MAX, baseMomentum - penalty)),
  );
}
