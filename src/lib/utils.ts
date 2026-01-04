import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  format,
  formatDistanceToNow,
  isToday,
  isYesterday,
  isThisWeek,
  startOfWeek,
  endOfWeek,
  startOfDay,
  endOfDay,
  subDays,
  isBefore,
} from "date-fns";
import { id } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return format(d, "dd MMM yyyy", { locale: id });
}

export function formatDateTime(date: Date | string): string {
  const d = new Date(date);
  return format(d, "dd MMM yyyy, HH:mm", { locale: id });
}

export function formatRelativeTime(date: Date | string): string {
  const d = new Date(date);
  
  if (isToday(d)) {
    return "Hari ini";
  }
  
  if (isYesterday(d)) {
    return "Kemarin";
  }
  
  if (isThisWeek(d, { weekStartsOn: 1 })) {
    return format(d, "EEEE", { locale: id });
  }
  
  return formatDistanceToNow(d, { addSuffix: true, locale: id });
}

export function formatTime(date: Date): string {
  return format(date, "HH:mm:ss");
}

export function formatShortDate(date: Date): string {
  return format(date, "EEE, dd MMM", { locale: id });
}

export function getStartOfToday(): Date {
  return startOfDay(new Date());
}

export function getEndOfToday(): Date {
  return endOfDay(new Date());
}

export function getStartOfWeek(): Date {
  return startOfWeek(new Date(), { weekStartsOn: 1 });
}

export function getEndOfWeek(): Date {
  return endOfWeek(new Date(), { weekStartsOn: 1 });
}

export function getLast7Days(): { start: Date; end: Date }[] {
  const days: { start: Date; end: Date }[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = subDays(new Date(), i);
    days.push({
      start: startOfDay(day),
      end: endOfDay(day),
    });
  }
  return days;
}

export function isOverdue(date: Date | string): boolean {
  return isBefore(new Date(date), new Date());
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func(...args);
    }, wait);
  };
}

export function getMonthName(month: number): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  return months[month];
}

export function calculatePercentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}

export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce((result, item) => {
    const groupKey = String(item[key]);
    if (!result[groupKey]) {
      result[groupKey] = [];
    }
    result[groupKey].push(item);
    return result;
  }, {} as Record<string, T[]>);
}

export function sortByCount<T extends Record<string, unknown>>(
  array: T[],
  key: keyof T,
  limit?: number
): { name: string; count: number }[] {
  const grouped = groupBy(array, key);
  const sorted = Object.entries(grouped)
    .map(([name, items]) => ({ name, count: items.length }))
    .sort((a, b) => b.count - a.count);

  return limit ? sorted.slice(0, limit) : sorted;
}