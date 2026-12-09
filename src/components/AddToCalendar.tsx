"use client";

import { googleCalendarUrl, icsContent } from "@/lib/calendarLinks";
import type { Booking } from "@/lib/types";
import { buttonClasses } from "./ui";

export default function AddToCalendar({ booking, compact }: { booking: Booking; compact?: boolean }) {
  function downloadIcs() {
    const blob = new Blob([icsContent(booking)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `partiers-${booking.date}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const size = compact ? "xs" : "sm";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={googleCalendarUrl(booking)}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClasses({ variant: "secondary", size, className: "bg-card" })}
      >
        <span aria-hidden="true">📅</span> Google Calendar
      </a>
      <button
        type="button"
        onClick={downloadIcs}
        className={buttonClasses({ variant: "secondary", size, className: "bg-card" })}
      >
        <span aria-hidden="true">⬇️</span> Apple / Outlook
      </button>
    </div>
  );
}
