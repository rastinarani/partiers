// Time-slot maths shared by the booking form (browser) and the API
// (server). No database imports here so client components can use it.

export const DURATION_OPTIONS = [60, 90, 120, 180, 240] as const;
export type DurationMinutes = (typeof DURATION_OPTIONS)[number];

/** Bookings made before durations existed are treated as this long. */
export const DEFAULT_DURATION: DurationMinutes = 120;

/**
 * When a party may start, in Vancouver time. Change these to change the
 * start times offered in the booking form and accepted by the API.
 * Owner's choice (2026-12-16): 9:00 AM to 6:00 PM, every half hour.
 */
export const BUSINESS_HOURS = { firstStart: "09:00", lastStart: "18:00", stepMinutes: 30 } as const;

/** Events must finish by midnight so a booking never spans two dates. */
export const DAY_END_MINUTES = 24 * 60;

export interface TimeRange {
  start: string; // "HH:MM"
  end: string; // "HH:MM", may be "24:00"
}

export function isDuration(value: unknown): value is DurationMinutes {
  return DURATION_OPTIONS.includes(value as DurationMinutes);
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function toRange(time: string, durationMinutes: number): TimeRange {
  return { start: time, end: minutesToTime(timeToMinutes(time) + durationMinutes) };
}

/** Touching ranges (one ends at 4:00, the next starts at 4:00) don't overlap. */
export function rangesOverlap(a: TimeRange, b: TimeRange): boolean {
  return timeToMinutes(a.start) < timeToMinutes(b.end) && timeToMinutes(b.start) < timeToMinutes(a.end);
}

export function findOverlap<T extends TimeRange>(range: TimeRange, taken: T[]): T | undefined {
  return taken.find((t) => rangesOverlap(range, t));
}

export function endsByMidnight(time: string, durationMinutes: number): boolean {
  return timeToMinutes(time) + durationMinutes <= DAY_END_MINUTES;
}

export function formatClock(time: string): string {
  const minutes = timeToMinutes(time) % DAY_END_MINUTES;
  return new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatTimeRange(time: string, durationMinutes: number): string {
  const { end } = toRange(time, durationMinutes);
  return `${formatClock(time)} – ${formatClock(end)}`;
}

export function formatDuration(minutes: number): string {
  const hours = minutes / 60;
  return `${hours} ${hours === 1 ? "hour" : "hours"}`;
}

const CLOCK_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function startTimes(): string[] {
  const first = timeToMinutes(BUSINESS_HOURS.firstStart);
  const last = timeToMinutes(BUSINESS_HOURS.lastStart);
  const times: string[] = [];
  for (let minutes = first; minutes <= last; minutes += BUSINESS_HOURS.stepMinutes) {
    times.push(minutesToTime(minutes));
  }
  return times;
}

export function isBookableStartTime(time: string): boolean {
  return CLOCK_RE.test(time) && startTimes().includes(time);
}

export type DayPart = "Morning" | "Afternoon" | "Evening";

export function dayPart(time: string): DayPart {
  const minutes = timeToMinutes(time);
  if (minutes < 12 * 60) return "Morning";
  return minutes < 17 * 60 ? "Afternoon" : "Evening";
}

/** "14:00" + 120 → "2:00 – 4:00 PM"; "11:00" + 120 → "11:00 AM – 1:00 PM". */
export function formatTimeSpan(time: string, durationMinutes: number): string {
  const start = formatClock(time);
  const end = formatClock(toRange(time, durationMinutes).end);
  const [startClock, startPeriod] = start.split(" ");
  return startPeriod === end.split(" ")[1] ? `${startClock} – ${end}` : `${start} – ${end}`;
}

export function formatDurationLabel(minutes: number): string {
  if (minutes === 60) return "1 hour";
  if (minutes % 60 === 30) return `${Math.floor(minutes / 60)}½ hours`;
  return `${minutes / 60} hours`;
}
