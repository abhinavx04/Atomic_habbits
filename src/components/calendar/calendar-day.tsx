"use client";

import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/config/site";
import type { CalendarDayInfo } from "@/types";
import { SPRING_SNAPPY } from "@/animations/springs";

interface CalendarDayProps {
  day: CalendarDayInfo;
}

export function CalendarDay({ day }: CalendarDayProps) {
  const router = useRouter();
  const dayNumber = parseInt(day.date.split("-")[2], 10);

  if (!day.isCurrentMonth) {
    return <div className="aspect-square" aria-hidden="true" />;
  }

  const isCompleted = day.momentum >= 80;
  const isPartial = day.momentum > 0 && day.momentum < 80;
  const hasTakenPart = day.momentum > 0;
  const isClickable = day.isToday || day.isFuture || hasTakenPart;

  function handleClick() {
    if (!isClickable) return;
    router.push(ROUTES.day(day.date));
  }

  return (
    <motion.button
      whileTap={isClickable ? { scale: 0.9 } : undefined}
      transition={{ type: "spring", ...SPRING_SNAPPY }}
      onClick={handleClick}
      disabled={!isClickable}
      className={cn(
        "relative flex aspect-square items-center justify-center rounded-[var(--radius-md)] text-sm transition-colors",
        "focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-1",
        !isClickable && "text-text-tertiary/40 cursor-default opacity-50",
        day.isFuture && isClickable && "text-text-primary hover:bg-surface-hover cursor-pointer",
        day.isToday && !isCompleted && "ring-1 ring-accent/40",
        isCompleted &&
          "bg-accent/15 text-accent font-semibold",
        isPartial &&
          "bg-surface-hover text-text-secondary",
        !isCompleted &&
          !isPartial &&
          !day.isFuture &&
          isClickable &&
          "text-text-secondary hover:bg-surface-hover cursor-pointer",
      )}
      aria-label={`${day.date}${day.isToday ? ", today" : ""}${isCompleted ? ", completed" : ""}`}
    >
      {dayNumber}
      {/* Completion dot */}
      {isCompleted ? (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", ...SPRING_SNAPPY }}
          className="absolute bottom-1 h-1 w-1 rounded-full bg-accent"
          aria-hidden="true"
        />
      ) : null}
    </motion.button>
  );
}
