"use client";

import { useMemo } from "react";
import { CalendarDay } from "./calendar-day";
import {
  getDaysInMonth,
  getFirstDayOfWeek,
  formatDateKey,
  getTodayKey,
  isFuture,
} from "@/lib/date";
import type { DayData, CalendarDayInfo } from "@/types";

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface CalendarGridProps {
  year: number;
  month: number;
  daysData: DayData[];
}

export function CalendarGrid({ year, month, daysData }: CalendarGridProps) {
  const todayKey = getTodayKey();

  const days = useMemo(() => {
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfWeek(year, month);

    const dayDataMap = new Map<string, DayData>();
    for (const d of daysData) {
      dayDataMap.set(d.date, d);
    }

    const cells: CalendarDayInfo[] = [];

    // Empty cells before first day
    for (let i = 0; i < firstDay; i++) {
      cells.push({
        date: `empty-${i}`,
        momentum: 0,
        hasData: false,
        isToday: false,
        isFuture: false,
        isCurrentMonth: false,
      });
    }

    // Actual days
    for (const date of daysInMonth) {
      const dateKey = formatDateKey(date);
      const data = dayDataMap.get(dateKey);

      cells.push({
        date: dateKey,
        momentum: data?.momentum ?? 0,
        hasData: !!data,
        isToday: dateKey === todayKey,
        isFuture: isFuture(dateKey),
        isCurrentMonth: true,
      });
    }

    return cells;
  }, [year, month, daysData, todayKey]);

  return (
    <div>
      {/* Weekday headers */}
      <div className="mb-2 grid grid-cols-7 gap-1">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="text-center text-[11px] font-medium uppercase tracking-wider text-text-tertiary"
          >
            {label}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-1" role="grid" aria-label="Calendar">
        {days.map((day) => (
          <CalendarDay key={day.date} day={day} />
        ))}
      </div>
    </div>
  );
}
