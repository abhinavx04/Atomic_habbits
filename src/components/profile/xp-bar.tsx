"use client";

import { motion } from "motion/react";
import { levelProgress, xpForLevel, xpForNextLevel } from "@/constants/xp";
import { SPRING_GENTLE } from "@/animations/springs";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

interface XPBarProps {
  totalXP: number;
  level: number;
}

export function XPBar({ totalXP, level }: XPBarProps) {
  const progress = levelProgress(totalXP);
  const currentLevelXP = xpForLevel(level);
  const nextLevelXP = xpForNextLevel(level);
  const prefersReduced = useReducedMotion();

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-[13px]">
        <span className="text-text-secondary">Level {level}</span>
        <span className="text-text-tertiary tabular-nums">
          {totalXP - currentLevelXP} / {nextLevelXP - currentLevelXP} XP
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-surface-active">
        <motion.div
          className="h-full rounded-full bg-accent"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { type: "spring", ...SPRING_GENTLE }
          }
        />
      </div>
      <p className="text-[11px] text-text-tertiary text-right">
        Level {level + 1} at {nextLevelXP.toLocaleString()} XP
      </p>
    </div>
  );
}
