// "Add to calendar" helpers. Pure functions, safe in client components.
// Times are local to the service area, so both formats name the time zone.

import { ACTIVITIES, EVENT_TYPES } from "./eventOptions";
import { SERVICE_TIME_ZONE } from "./bookingDates";
import { timeToMinutes } from "./schedule";
import type { Booking } from "./types";

export type CalendarBooking = Pick<
  Booking,
  "_id" | "date" | "time" | "durationMinutes" | "childName" | "eventType" | "location" | "activities" | "referenceCode"
>;

/** "2026-12-19" + "14:00" + 120 → ["20261219T140000", "20261219T160000"]. */
export function calendarStamps(date: string, time: string, durationMinutes: number): [string, string] {
  const day = date.replaceAll("-", "");
  const stamp = (minutes: number) => {
    // A party ending exactly at midnight ends at 00:00 the next day.
    if (minutes >= 24 * 60) {
      const next = new Date(`${date}T00:00:00Z`);
      next.setUTCDate(next.getUTCDate() + 1);
      return `${next.toISOString().slice(0, 10).replaceAll("-", "")}T000000`;
    }
    const h = String(Math.floor(minutes / 60)).padStart(2, "0");
    const m = String(minutes % 60).padStart(2, "0");
    return `${day}T${h}${m}00`;
  };
  const start = timeToMinutes(time);
  return [stamp(start), stamp(start + durationMinutes)];
}

export function eventTitle(booking: CalendarBooking): string {
  const kind = booking.eventType && booking.eventType !== "other" ? EVENT_TYPES[booking.eventType] : "Party";
  return `${kind} for ${booking.childName} with Partiers`;
}

export function eventDescription(booking: CalendarBooking): string {
  const lines = ["Kids’ entertainment with Nikki & Manna (Partiers)."];
  if (booking.activities?.length) {
    lines.push(`Activities: ${booking.activities.map((a) => ACTIVITIES[a]).join(", ")}`);
  }
  if (booking.referenceCode) lines.push(`Reference: ${booking.referenceCode}`);
  return lines.join("\n");
}

export function googleCalendarUrl(booking: CalendarBooking, { tentative = false }: { tentative?: boolean } = {}): string {
  const [start, end] = calendarStamps(booking.date, booking.time, booking.durationMinutes);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${tentative ? "Requested: " : ""}${eventTitle(booking)}`,
    dates: `${start}/${end}`,
    ctz: SERVICE_TIME_ZONE,
    details: eventDescription(booking),
  });
  if (booking.location) params.set("location", booking.location);
  return `https://calendar.google.com/calendar/render?${params}`;
}

function escapeIcs(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

export function icsContent(
  booking: CalendarBooking,
  now: Date = new Date(),
  { tentative = false }: { tentative?: boolean } = {},
): string {
  const [start, end] = calendarStamps(booking.date, booking.time, booking.durationMinutes);
  const title = `${tentative ? "Requested: " : ""}${eventTitle(booking)}`;
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Partiers//Bookings//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${booking._id}@partiers`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=${SERVICE_TIME_ZONE}:${start}`,
    `DTEND;TZID=${SERVICE_TIME_ZONE}:${end}`,
    `SUMMARY:${escapeIcs(title)}`,
    ...(tentative ? ["STATUS:TENTATIVE"] : []),
    `DESCRIPTION:${escapeIcs(eventDescription(booking))}`,
    ...(booking.location ? [`LOCATION:${escapeIcs(booking.location)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}

/** Whole days from today until the event date ("YYYY-MM-DD" strings). */
export function daysUntil(date: string, today: string): number {
  const ms = Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

export function countdownLabel(date: string, today: string): string {
  const days = daysUntil(date, today);
  if (days <= 0) return "Today!";
  if (days === 1) return "Tomorrow";
  if (days < 14) return `In ${days} days`;
  const weeks = Math.round(days / 7);
  return days < 30 ? `In ${weeks} ${weeks === 1 ? "week" : "weeks"}` : `In ${days} days`;
}
