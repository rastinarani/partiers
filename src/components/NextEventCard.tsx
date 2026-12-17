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
      className="rounded-2xl bg-foreground p-6 text-card sm:p-8"
    >
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-base text-card/75">
            {confirmed ? "Your next event" : "Waiting for confirmation"}
          </span>
          <span className="rounded-md bg-card px-2 py-1 text-sm font-medium text-foreground">
            {countdownLabel(booking.date, today)}
          </span>
        </div>
        <h2 id="next-event-title" className="mt-4 text-3xl sm:text-4xl">
          {formatLongDate(booking.date)}
        </h2>
        <p className="mt-1 text-lg text-card/85">
          {formatTimeRange(booking.time, booking.durationMinutes)} · {booking.childName}
          {booking.numberOfChildren > 1 ? ` + ${booking.numberOfChildren - 1} more` : ""}
        </p>
        <div className="text-card/75 [&_p]:text-card/75">
          <EventDetails booking={booking} />
        </div>
        {confirmed ? (
          <div className="mt-5 text-foreground">
            <AddToCalendar booking={booking} />
          </div>
        ) : (
          <p className="mt-5 text-base text-card/80">
            Nikki and Manna will get in touch to confirm the details. We’ll show it here once it’s set.
          </p>
        )}
      </div>
    </section>
  );
}
