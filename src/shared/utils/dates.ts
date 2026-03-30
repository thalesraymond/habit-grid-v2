/**
 * Date utilities for Habit Grid.
 * All dates stored as ISO 8601 calendar date strings (YYYY-MM-DD).
 */

export function getTodayDate(): string {
  return formatDate(new Date());
}

export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(dateStr: string, days: number): string {
  const date = parseDate(dateStr);
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

export function subtractDays(dateStr: string, days: number): string {
  return addDays(dateStr, -days);
}

export function getDayOfWeek(dateStr: string): number {
  return parseDate(dateStr).getDay(); // 0 = Sunday
}

export function getDayName(dayNumber: number): string {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days[dayNumber];
}

export function getDateRange(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  let current = startDate;
  while (current <= endDate) {
    dates.push(current);
    current = addDays(current, 1);
  }
  return dates;
}

export function daysBetween(dateA: string, dateB: string): number {
  const a = parseDate(dateA);
  const b = parseDate(dateB);
  const diffMs = Math.abs(b.getTime() - a.getTime());
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Check if a habit should be active today based on its frequency config.
 */
export function isHabitActiveToday(
  frequencyType: string,
  frequencyConfig: string,
  today: string
): boolean {
  switch (frequencyType) {
    case "daily":
      return true;

    case "specific_days": {
      const days: number[] = JSON.parse(frequencyConfig);
      const todayDow = getDayOfWeek(today);
      return days.includes(todayDow);
    }

    case "weekly":
      // Weekly habits are always "active" — the target is checked elsewhere
      return true;

    default:
      return true;
  }
}
