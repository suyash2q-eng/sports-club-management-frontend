const DAY_MS = 86_400_000;

export function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fromISODate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function startOfWeek(date: Date = new Date()): Date {
  const base = startOfDay(date);
  const weekday = (base.getDay() + 6) % 7;
  return addDays(base, -weekday);
}

export function addWeeks(date: Date, weeks: number): Date {
  return addDays(date, weeks * 7);
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatDate(
  value: string | Date,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = typeof value === "string" ? fromISODate(value) : value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...options,
  }).format(date);
}

export function formatShortDate(value: string | Date): string {
  return formatDate(value, { year: undefined });
}

export function formatWeekday(value: string | Date): string {
  const date = typeof value === "string" ? fromISODate(value) : value;
  return new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(date);
}

export function formatDayNumber(value: string | Date): string {
  const date = typeof value === "string" ? fromISODate(value) : value;
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit" }).format(date);
}

export function formatMonthYear(value: string | Date): string {
  const date = typeof value === "string" ? fromISODate(value) : value;
  return new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatTime(value: string, use12Hour = true): string {
  const [rawHour, rawMinute] = value.split(":");
  const hour = Number(rawHour);
  const minute = Number(rawMinute);
  const date = new Date(2000, 0, 1, hour, minute);
  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: use12Hour,
  }).format(date);
}

export function addMinutesToTime(value: string, minutes: number): string {
  const total = parseTimeToMinutes(value) + minutes;
  const normalized = ((total % 1440) + 1440) % 1440;
  return minutesToTime(normalized);
}

export function formatTimeRange(start: string, duration: number): string {
  return `${formatTime(start)} – ${formatTime(addMinutesToTime(start, duration))}`;
}

export function parseTimeToMinutes(value: string): number {
  const [hour, minute] = value.split(":").map(Number);
  return (hour || 0) * 60 + (minute || 0);
}

export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function relativeDayLabel(value: string): string {
  const date = fromISODate(value);
  const today = startOfDay(new Date());
  const diff = Math.round(
    (startOfDay(date).getTime() - today.getTime()) / DAY_MS,
  );
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff > 1 && diff < 7) return `In ${diff} days`;
  return formatShortDate(value);
}

export interface WeekWindow {
  weekStart: string;
  weekEnd: string;
  days: string[];
  prevWeek: string;
  nextWeek: string;
  today: string;
  todayIndex: number | null;
}

export function getWeekWindow(weekParam?: string | null): WeekWindow {
  const today = startOfDay(new Date());
  let anchor = today;
  if (weekParam) {
    const parsed = fromISODate(weekParam);
    if (!Number.isNaN(parsed.getTime())) anchor = parsed;
  }
  const monday = startOfWeek(anchor);
  const days = Array.from({ length: 7 }, (_, index) =>
    toISODate(addDays(monday, index)),
  );
  const todayISO = toISODate(today);
  return {
    weekStart: days[0],
    weekEnd: days[6],
    days,
    prevWeek: toISODate(addWeeks(monday, -1)),
    nextWeek: toISODate(addWeeks(monday, 1)),
    today: todayISO,
    todayIndex: days.includes(todayISO) ? days.indexOf(todayISO) : null,
  };
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
