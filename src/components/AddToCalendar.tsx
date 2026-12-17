"use client";

import { googleCalendarUrl, icsContent, type CalendarBooking } from "@/lib/calendarLinks";
import { buttonClasses, Icon } from "./ui";

export default function AddToCalendar({
  booking,
  compact,
  tentative,
}: {
  booking: CalendarBooking;
  compact?: boolean;
  /** For a request that isn't confirmed yet. */
  tentative?: boolean;
}) {
  function downloadIcs() {
    const blob = new Blob([icsContent(booking, new Date(), { tentative })], { type: "text/calendar;charset=utf-8" });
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
        href={googleCalendarUrl(booking, { tentative })}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClasses({ variant: "secondary", size, className: "inline-flex items-center gap-2" })}
      >
        <Icon name="calendar" size={16} /> Google Calendar
      </a>
      <button
        type="button"
        onClick={downloadIcs}
        className={buttonClasses({ variant: "secondary", size, className: "inline-flex items-center gap-2" })}
      >
        <Icon name="download" size={16} /> Apple / Outlook
      </button>
    </div>
  );
}
