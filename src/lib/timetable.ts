import { parseTimeToMinutes, toISODate } from "./dates";

export const TIMETABLE_SLOT_HEIGHT = 72;
export const TIMETABLE_COLORS = [
  "gantt-green",
  "gantt-blue",
  "gantt-amber",
  "gantt-purple",
  "gantt-rose",
] as const;

export type TimetableColor = (typeof TIMETABLE_COLORS)[number];

export function colorForSport(sportId: number): TimetableColor {
  return TIMETABLE_COLORS[Math.abs(sportId) % TIMETABLE_COLORS.length];
}

export interface TimetableBounds {
  startHour: number;
  endHour: number;
  hours: string[];
}

export function timetableBounds(
  sessions: Array<{ session_time: string; duration: number }>,
  defaultStartHour = 6,
  defaultEndHour = 22,
): TimetableBounds {
  let startMinute = Number.POSITIVE_INFINITY;
  let endMinute = Number.NEGATIVE_INFINITY;
  for (const session of sessions) {
    const start = parseTimeToMinutes(session.session_time);
    startMinute = Math.min(startMinute, start);
    endMinute = Math.max(
      endMinute,
      start + Math.max(15, session.duration || 60),
    );
  }
  if (!Number.isFinite(startMinute)) {
    return buildBounds(defaultStartHour, defaultEndHour);
  }
  const startHour = Math.max(0, Math.min(23, Math.floor(startMinute / 60)));
  const endHour = Math.max(
    startHour + 1,
    Math.min(24, Math.ceil(endMinute / 60)),
  );
  return buildBounds(startHour, endHour);
}

function buildBounds(startHour: number, endHour: number): TimetableBounds {
  return {
    startHour,
    endHour,
    hours: Array.from({ length: endHour - startHour }, (_, index) => {
      const hour = startHour + index;
      return `${String(hour).padStart(2, "0")}:00`;
    }),
  };
}

export interface Geometry {
  startMin: number;
  endMin: number;
  topPx: number;
  heightPx: number;
  compact: boolean;
}

export function timetableGeometry(
  startTime: string,
  duration: number,
  startHour: number,
  endHour?: number,
): Geometry {
  const safeDuration = Math.max(15, duration || 60);
  const startMin = parseTimeToMinutes(startTime);
  let endMin = startMin + safeDuration;
  if (endHour !== undefined) endMin = Math.min(endMin, endHour * 60);
  return {
    startMin,
    endMin,
    topPx:
      Math.round(
        ((startMin - startHour * 60) / 60) * TIMETABLE_SLOT_HEIGHT * 10,
      ) / 10,
    heightPx:
      Math.round(
        Math.max(34, ((endMin - startMin) / 60) * TIMETABLE_SLOT_HEIGHT) * 10,
      ) / 10,
    compact:
      Math.max(34, ((endMin - startMin) / 60) * TIMETABLE_SLOT_HEIGHT) < 64,
  };
}

export interface TimedItem<T> {
  date: string;
  startMin: number;
  endMin: number;
  data: T;
}

export interface LaidOutItem<T> extends TimedItem<T> {
  lane: number;
  laneCount: number;
  leftPct: number;
  widthPct: number;
}

export interface TimetableDay<T> {
  date: string;
  isToday: boolean;
  items: Array<LaidOutItem<T>>;
}

export function buildTimetableDays<T>(
  days: string[],
  items: Array<TimedItem<T>>,
  todayISO: string,
): Array<TimetableDay<T>> {
  return days.map((date) => {
    const dayItems = items.filter((item) => item.date === date);
    const laneEnds: number[] = [];
    const laidOut: Array<LaidOutItem<T>> = [];
    for (const item of [...dayItems].sort(
      (a, b) => a.startMin - b.startMin || a.endMin - b.endMin,
    )) {
      let lane = laneEnds.findIndex((end) => item.startMin >= end);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(item.endMin);
      } else {
        laneEnds[lane] = item.endMin;
      }
      laidOut.push({ ...item, lane, laneCount: 1, leftPct: 0, widthPct: 100 });
    }
    const laneCount = Math.max(1, laneEnds.length);
    for (const item of laidOut) {
      item.laneCount = laneCount;
      item.leftPct = Math.round((item.lane / laneCount) * 10000) / 100;
      item.widthPct = Math.round((100 / laneCount) * 100) / 100;
    }
    return {
      date,
      isToday: date === todayISO,
      items: laidOut.sort((a, b) => a.startMin - b.startMin || a.lane - b.lane),
    };
  });
}

export function nowMarker(
  todayISO: string,
  startHour: number,
  endHour: number,
  now: Date = new Date(),
): { topPx: number; label: string } | null {
  if (todayISO !== toISODate(now)) return null;
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (minutes < startHour * 60 || minutes > endHour * 60) return null;
  return {
    topPx:
      Math.round(
        ((minutes - startHour * 60) / 60) * TIMETABLE_SLOT_HEIGHT * 10,
      ) / 10,
    label: now.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
  };
}

export type { TimedItem as TimetableItem };
