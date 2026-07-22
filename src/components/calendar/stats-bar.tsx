"use client";

import { motion } from "motion/react";
import { Flame, Zap, Trophy } from "lucide-react";
import { slideUp } from "@/animations/variants";

interface StatsBarProps {
  streak: number;
  level: number;
  totalXP: number;
}

export function StatsBar({ streak, level, totalXP }: StatsBarProps) {
  return (
    <motion.div
      variants={slideUp}
      initial="initial"
      animate="animate"
      className="flex items-center justify-center gap-8"
    >
      <StatItem
        icon={<Flame className="h-4 w-4 text-accent" aria-hidden="true" />}
        label="Streak"
        value={streak}
      />
      <StatItem
        icon={<Trophy className="h-4 w-4 text-accent" aria-hidden="true" />}
        label="Level"
        value={level}
      />
      <StatItem
        icon={<Zap className="h-4 w-4 text-accent" aria-hidden="true" />}
        label="XP"
        value={totalXP}
      />
    </motion.div>
  );
}

function StatItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <div className="flex flex-col">
        <span className="text-base font-semibold tabular-nums text-text-primary">
          {value.toLocaleString()}
        </span>
        <span className="text-[11px] text-text-tertiary">{label}</span>
      </div>
    </div>
  );
}
