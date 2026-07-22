"use client";

import { motion } from "motion/react";
import { Minus } from "lucide-react";
import type { Habit } from "@/types";
import { SPRING_SNAPPY } from "@/animations/springs";

interface BadHabitCardProps {
  habit: Habit;
  occurrences: number;
  onRecord: () => void;
}

export function BadHabitCard({
  habit,
  occurrences,
  onRecord,
}: BadHabitCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-[var(--radius-lg)] border border-border bg-surface p-4">
      <div className="flex-1 min-w-0">
        <p className="text-[15px] font-medium text-text-primary">
          {habit.title}
        </p>
        {occurrences > 0 ? (
          <p className="mt-0.5 text-[13px] text-danger">
            {occurrences} {occurrences === 1 ? "time" : "times"} today
          </p>
        ) : (
          <p className="mt-0.5 text-[13px] text-text-tertiary">
            None today — keep it up
          </p>
        )}
      </div>

      <motion.button
        whileTap={{ scale: 0.85 }}
        transition={{ type: "spring", ...SPRING_SNAPPY }}
        onClick={onRecord}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-danger/30 bg-danger-dim text-danger hover:bg-danger/20 transition-colors"
        aria-label={`Record occurrence of ${habit.title}`}
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </motion.button>
    </div>
  );
}
