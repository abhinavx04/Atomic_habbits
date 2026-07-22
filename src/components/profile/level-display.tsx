"use client";

import { motion } from "motion/react";
import { scaleIn } from "@/animations/variants";

interface LevelDisplayProps {
  level: number;
}

export function LevelDisplay({ level }: LevelDisplayProps) {
  return (
    <motion.div
      variants={scaleIn}
      initial="initial"
      animate="animate"
      className="flex flex-col items-center gap-2"
    >
      <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-accent/30 bg-accent/10">
        <span className="text-4xl font-bold text-accent">{level}</span>
      </div>
      <span className="text-[13px] font-medium text-text-secondary">
        Level
      </span>
    </motion.div>
  );
}
