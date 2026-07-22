"use client";

import { motion, AnimatePresence } from "motion/react";
import { HabitCheckbox } from "./habit-checkbox";
import { cn } from "@/lib/utils";
import type { Habit } from "@/types";
import { SPRING_SNAPPY } from "@/animations/springs";

interface HabitCardProps {
  habit: Habit;
  isCompleted: boolean;
  onToggle: () => void;
  xpGained?: number;
}

export function HabitCard({
  habit,
  isCompleted,
  onToggle,
  xpGained,
}: HabitCardProps) {
  return (
    <motion.div
      layout
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", ...SPRING_SNAPPY }}
      className={cn(
        "relative flex items-center gap-4 rounded-[var(--radius-lg)] border p-4 transition-colors",
        isCompleted
          ? "border-accent/20 bg-accent/[0.04]"
          : "border-border bg-surface hover:bg-surface-hover",
      )}
    >
      <HabitCheckbox checked={isCompleted} onToggle={onToggle} />

      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "text-[15px] font-medium transition-colors",
            isCompleted ? "text-accent" : "text-text-primary",
          )}
        >
          {habit.title}
        </p>
        {habit.minimumVersion ? (
          <p className="mt-0.5 text-[13px] text-text-tertiary truncate">
            Min: {habit.minimumVersion}
          </p>
        ) : null}
      </div>

      {/* XP float animation */}
      <AnimatePresence>
        {xpGained && xpGained > 0 ? (
          <motion.span
            key="xp"
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 0, y: -30 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute right-4 top-1 text-[11px] font-bold text-accent-glow"
          >
            +{xpGained} XP
          </motion.span>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
