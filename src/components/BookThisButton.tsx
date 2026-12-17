"use client";

import type { EventType } from "@/lib/eventOptions";
import { CHOOSE_EVENT } from "./BookingForm";
import { buttonClasses } from "./ui";

/** Picks the party type in the booking form, then jumps to it. Without JavaScript the link still works. */
export default function BookThisButton({ eventType, label }: { eventType: EventType; label: string }) {
  return (
    <a
      href={`/?event=${eventType}#booking`}
      aria-label={`Book this: ${label}`}
      className={buttonClasses({ variant: "secondary", className: "w-full" })}
      onClick={(event) => {
        const form = document.getElementById("booking");
        if (!form) return;
        event.preventDefault();
        window.dispatchEvent(new CustomEvent(CHOOSE_EVENT, { detail: eventType }));
        form.scrollIntoView({ block: "start" });
        history.replaceState(null, "", "#booking");
      }}
    >
      Book this
    </a>
  );
}
