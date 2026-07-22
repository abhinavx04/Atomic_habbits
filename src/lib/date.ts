/**
 * Format a Date to YYYY-MM-DD string (local timezone).
 */
export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Parse a YYYY-MM-DD string back to a Date (local timezone, midnight).
 */
export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Get today's date key.
 */
export function getTodayKey(): string {
  return formatDateKey(new Date());
}

/**
 * Check if a date key represents today.
 */
export function isToday(dateKey: string): boolean {
  return dateKey === getTodayKey();
}

/**
 * Check if a date key is in the future.
 */
export function isFuture(dateKey: string): boolean {
  return dateKey > getTodayKey();
}

/**
 * Get all days in a month as Date objects.
 */
export function getDaysInMonth(year: number, month: number): Date[] {
  const days: Date[] = [];
  const daysCount = new Date(year, month + 1, 0).getDate();

  for (let day = 1; day <= daysCount; day++) {
    days.push(new Date(year, month, day));
  }

  return days;
}

/**
 * Get the day of week for the 1st of a month (0 = Sunday).
 */
export function getFirstDayOfWeek(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

/**
 * Format a month/year for display: "July 2026"
 */
export function formatMonthYear(year: number, month: number): string {
  return new Date(year, month).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

/**
 * Format a date for the day page header: "Tuesday, July 22"
 */
export function formatDayHeader(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}
