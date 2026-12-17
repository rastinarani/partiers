"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import BookingCelebration from "./BookingCelebration";
import AddToCalendar from "./AddToCalendar";
import type { NewBooking } from "@/lib/types";
import { formatPartyDate } from "@/lib/bookingDates";
import { formatTimeSpan } from "@/lib/schedule";
import { REPLY_TIME } from "@/lib/siteContact";
import { Button, buttonClasses, Card, Icon } from "./ui";

export interface BookingSummary extends NewBooking {
  referenceCode: string;
}

export default function BookingConfirmation({
  summary,
  loggedIn,
  onReset,
}: {
  summary: BookingSummary;
  loggedIn: boolean;
  onReset: () => void;
}) {
  const s = summary;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const firstName = s.parentName.split(" ")[0];

  return (
    <Card className="p-6 sm:p-10">
      <BookingCelebration />
      <div className="text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-success-soft text-success">
          <Icon name="check" size={32} />
        </div>
        <h3 ref={heading} tabIndex={-1} className="rounded-lg text-3xl font-medium sm:text-4xl">
          Thank you, {firstName}. Your request is in
        </h3>
        <p className="mx-auto mt-4 max-w-xl text-lg">
          {formatPartyDate(s.date, true)}, {formatTimeSpan(s.time, s.durationMinutes)}, for {s.childName}.
        </p>
        <p className="mt-6 text-base text-muted">Your reference number, in case you need it:</p>
        <p className="mt-2 inline-block rounded-xl border-2 border-dashed border-field-border px-6 py-3 font-mono text-3xl font-medium tracking-wider tabular-nums">
          {s.referenceCode}
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-xl">
        <h4 className="text-xl font-semibold">What happens next</h4>
        <ol className="mt-4 space-y-4 text-lg">
          <li className="flex gap-4">
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-raised font-semibold">1</span>
            <span>Nikki and Manna check their calendar. Nothing is booked until they confirm with you.</span>
          </li>
          <li className="flex gap-4">
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-raised font-semibold">2</span>
            <span>
              They’ll get in touch at <strong className="[overflow-wrap:anywhere]">{s.contact}</strong>, usually {REPLY_TIME}, to confirm the time and talk through the plan.
            </span>
          </li>
          <li className="flex gap-4">
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-raised font-semibold">3</span>
            <span>Once it’s confirmed, they bring the fun. Payment is cash or e-transfer, arranged with you directly. No card needed.</span>
          </li>
        </ol>

        <div className="mt-8 rounded-xl bg-raised p-5">
          <h4 className="text-lg font-semibold">Add it to your calendar</h4>
          <p className="mb-3 mt-1 text-base text-muted">It’s saved as “requested” until we confirm.</p>
          <AddToCalendar
            tentative
            booking={{ ...s, _id: s.referenceCode }}
          />
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {loggedIn ? (
            <Link href="/account" className={buttonClasses({ variant: "secondary" })}>
              See it in My bookings
            </Link>
          ) : (
            <p className="text-base text-muted">
              Want to keep track of it?{" "}
              <Link href="/signup" className="font-medium text-primary underline underline-offset-4">
                Create an account
              </Link>{" "}
              for next time.
            </p>
          )}
          <Button variant="secondary" onClick={onReset} className="sm:ml-auto">
            Send another request
          </Button>
        </div>
      </div>
    </Card>
  );
}
