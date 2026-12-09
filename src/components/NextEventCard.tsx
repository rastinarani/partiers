import { countdownLabel } from "@/lib/calendarLinks";
import { formatTimeRange } from "@/lib/schedule";
import type { Booking } from "@/lib/types";
import AddToCalendar from "./AddToCalendar";
import EventDetails from "./EventDetails";

function formatLongDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

/** The soonest upcoming confirmed (or else pending) booking, front and centre. */
export default function NextEventCard({ booking, today }: { booking: Booking; today: string }) {
  const confirmed = booking.status === "confirmed";
  return (
    <section
      aria-labelledby="next-event-title"
      className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-secondary-strong to-secondary p-6 text-white shadow-xl shadow-primary/20 sm:p-8"
    >
      <div aria-hidden="true" className="bg-dots absolute inset-0 opacity-25" />
      <div className="relative">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
            {confirmed ? "Your next event" : "Waiting for confirmation"}
          </span>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-primary">
            {countdownLabel(booking.date, today)}
          </span>
        </div>
        <h2 id="next-event-title" className="mt-4 text-3xl font-bold sm:text-4xl">
          {formatLongDate(booking.date)}
        </h2>
        <p className="mt-1 text-lg text-white/90">
          {formatTimeRange(booking.time, booking.durationMinutes)} · {booking.childName}
          {booking.numberOfChildren > 1 ? ` + ${booking.numberOfChildren - 1} more` : ""}
        </p>
        <div className="text-white/80 [&_p]:text-white/80">
          <EventDetails booking={booking} />
        </div>
        {confirmed ? (
          <div className="mt-5 text-foreground">
            <AddToCalendar booking={booking} />
          </div>
        ) : (
          <p className="mt-5 text-sm text-white/85">
            Nikki and Manna will get in touch to confirm the details. We’ll show it here once it’s set.
          </p>
        )}
      </div>
    </section>
  );
}
