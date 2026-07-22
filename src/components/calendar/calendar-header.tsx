"use client";

import { motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatMonthYear } from "@/lib/date";

interface CalendarHeaderProps {
  year: number;
  month: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export function CalendarHeader({
  year,
  month,
  onPrevMonth,
  onNextMonth,
}: CalendarHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={onPrevMonth}
        className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors"
        aria-label="Previous month"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </motion.button>

      <h2 className="text-lg font-semibold text-text-primary">
        {formatMonthYear(year, month)}
      </h2>

      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={onNextMonth}
        className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors"
        aria-label="Next month"
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </motion.button>
    </div>
  );
}
