"use client";

import { motion } from "motion/react";
import { Flame, Calendar } from "lucide-react";
import { slideUp } from "@/animations/variants";

interface StreakDisplayProps {
  currentStreak: number;
  longestStreak: number;
}

export function StreakDisplay({
  currentStreak,
  longestStreak,
}: StreakDisplayProps) {
  return (
    <motion.div
      variants={slideUp}
      initial="initial"
      animate="animate"
      className="grid grid-cols-2 gap-3"
    >
      <div className="flex flex-col items-center gap-2 rounded-[var(--radius-lg)] border border-border bg-surface p-4">
        <Flame className="h-5 w-5 text-accent" aria-hidden="true" />
        <span className="text-2xl font-bold tabular-nums text-text-primary">
          {currentStreak}
        </span>
        <span className="text-[11px] font-medium text-text-tertiary">
          Current Streak
        </span>
      </div>

      <div className="flex flex-col items-center gap-2 rounded-[var(--radius-lg)] border border-border bg-surface p-4">
        <Calendar className="h-5 w-5 text-text-secondary" aria-hidden="true" />
        <span className="text-2xl font-bold tabular-nums text-text-primary">
          {longestStreak}
        </span>
        <span className="text-[11px] font-medium text-text-tertiary">
          Longest Streak
        </span>
      </div>
    </motion.div>
  );
}
