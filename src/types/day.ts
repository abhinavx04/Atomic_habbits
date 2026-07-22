import type { Timestamp } from "firebase/firestore";

export interface DayData {
  date: string;
  momentum: number;
  xpEarned: number;
  completedHabits: string[];
  badHabitOccurrences: Record<string, number>;
  reflection: string;
  updatedAt: Timestamp;
}

export interface CalendarDayInfo {
  date: string;
  momentum: number;
  hasData: boolean;
  isToday: boolean;
  isFuture: boolean;
  isCurrentMonth: boolean;
}
