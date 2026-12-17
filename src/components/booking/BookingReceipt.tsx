import type { ReactNode } from "react";
import { formatPartyDate } from "@/lib/bookingDates";
import { ACTIVITIES, EVENT_TYPES, isEventType } from "@/lib/eventOptions";
import { formatDurationLabel, formatTimeSpan, isBookableStartTime } from "@/lib/schedule";
import type { BookingDraft } from "@/lib/types";
import { Button } from "../ui";

/** One plain line of what's chosen so far, e.g. "Thursday, December 17 · 2:00 – 4:00 PM · Birthday party". */
export function StepSummary({ draft }: { draft: BookingDraft }) {
  const parts = [
    draft.date && formatPartyDate(draft.date),
    isBookableStartTime(draft.time) && formatTimeSpan(draft.time, draft.durationMinutes),
    isEventType(draft.eventType) && EVENT_TYPES[draft.eventType],
  ].filter(Boolean);
  if (!parts.length) return null;
  return (
    <p className="rounded-xl bg-raised px-4 py-3 text-lg font-medium">
      <span className="sr-only">So far: </span>
      {parts.join(" · ")}
    </p>
  );
}

function Section({ title, edit, onEdit, children }: { title: string; edit: string; onEdit: () => void; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b-2 border-dashed border-card-border py-5 last:border-b-0">
      <div className="min-w-0">
        <h3 className="text-base font-semibold text-muted">{title}</h3>
        <div className="mt-1 space-y-1 text-lg [overflow-wrap:anywhere]">{children}</div>
      </div>
      <Button variant="secondary" size="sm" aria-label={edit} onClick={onEdit} className="shrink-0">
        Edit
      </Button>
    </div>
  );
}

/** The last step: the request laid out like a receipt, with an Edit button beside each part. */
export default function BookingReceipt({ draft, onEdit }: { draft: BookingDraft; onEdit: (step: number) => void }) {
  const children = Number(draft.numberOfChildren);
  return (
    <div className="rounded-2xl border-2 border-card-border bg-background px-5 sm:px-6">
      <Section title="Date" edit="Edit date" onEdit={() => onEdit(0)}>
        <p>{draft.date ? formatPartyDate(draft.date, true) : "Not chosen yet"}</p>
      </Section>
      <Section title="Time" edit="Edit time" onEdit={() => onEdit(1)}>
        <p>
          {isBookableStartTime(draft.time) ? formatTimeSpan(draft.time, draft.durationMinutes) : "Not chosen yet"}
          <span className="text-muted"> ({formatDurationLabel(draft.durationMinutes)}, Vancouver time)</span>
        </p>
      </Section>
      <Section title="Party details" edit="Edit party details" onEdit={() => onEdit(2)}>
        <p>{isEventType(draft.eventType) ? EVENT_TYPES[draft.eventType] : "Type not chosen"} at {draft.location || "a place not given yet"}</p>
        <p>Activities: {draft.activities.length ? draft.activities.map((a) => ACTIVITIES[a]).join(", ") : "we’ll suggest some"}</p>
        {draft.notes.trim() && <p className="whitespace-pre-wrap">Note: {draft.notes.trim()}</p>}
      </Section>
      <Section title="Your details" edit="Edit your details" onEdit={() => onEdit(3)}>
        <p>{draft.parentName}, {draft.contact}</p>
        <p>
          For {draft.childName}, age {draft.childAge}, with {children} {children === 1 ? "child" : "children"} in all
        </p>
      </Section>
    </div>
  );
}
