"use client";

import {
  DURATION_OPTIONS,
  dayPart,
  formatClock,
  formatDurationLabel,
  startTimes,
  toRange,
  type DayPart,
} from "@/lib/schedule";
import { Button } from "../ui";
import { ChoiceButton, FieldError } from "./fields";

export type AvailabilityStatus = "checking" | "failed" | "blocked" | "ready";

const PARTS: DayPart[] = ["Morning", "Afternoon", "Evening"];
const TIMES = startTimes();

export default function TimePicker({
  durationMinutes,
  time,
  status,
  isAvailable,
  onDuration,
  onTime,
  onRetry,
  onPickAnotherDay,
  durationError,
  timeError,
}: {
  durationMinutes: number;
  time: string;
  status: AvailabilityStatus;
  isAvailable: (time: string) => boolean;
  onDuration: (minutes: number) => void;
  onTime: (time: string) => void;
  onRetry: () => void;
  onPickAnotherDay: () => void;
  durationError?: string;
  timeError?: string;
}) {
  return (
    <div className="space-y-8">
      <fieldset aria-describedby={durationError ? "durationMinutes-error" : undefined}>
        <legend className="mb-3 text-lg font-semibold">How long should the party be?</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {DURATION_OPTIONS.map((minutes) => (
            <ChoiceButton
              key={minutes}
              name="durationMinutes"
              checked={durationMinutes === minutes}
              invalid={Boolean(durationError)}
              onChange={() => onDuration(minutes)}
            >
              {formatDurationLabel(minutes)}
            </ChoiceButton>
          ))}
        </div>
        <FieldError id="durationMinutes-error" message={durationError} />
      </fieldset>

      <div>
        <p className="mb-3 text-lg font-semibold" id="start-time-label">What time should it start?</p>
        {status === "checking" && (
          <div role="status" className="space-y-3">
            <p className="text-base text-muted">Checking which times are free…</p>
            <div aria-hidden="true" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {Array.from({ length: 8 }, (_, index) => (
                <span key={index} className="h-14 animate-pulse rounded-xl bg-raised" />
              ))}
            </div>
          </div>
        )}
        {status === "failed" && (
          <div role="alert" className="space-y-3 rounded-xl border-2 border-danger/40 bg-danger-soft p-4">
            <p className="text-base text-danger">We couldn’t check which times are free. Your connection may have dropped.</p>
            <Button variant="secondary" onClick={onRetry}>Try again</Button>
          </div>
        )}
        {status === "blocked" && (
          <div role="alert" className="space-y-3 rounded-xl border-2 border-danger/40 bg-danger-soft p-4">
            <p className="text-base text-danger">Sorry, we’re not available that day.</p>
            <Button variant="secondary" onClick={onPickAnotherDay}>Pick another day</Button>
          </div>
        )}
        {status === "ready" && (
          <div className="space-y-6" aria-labelledby="start-time-label" role="group">
            {PARTS.map((part) => (
              <fieldset key={part} aria-describedby={timeError ? "time-error" : undefined}>
                <legend className="mb-2 text-base font-semibold text-muted">{part}</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {TIMES.filter((slot) => dayPart(slot) === part).map((slot) => {
                    const available = isAvailable(slot);
                    return (
                      <ChoiceButton
                        key={slot}
                        name="time"
                        checked={time === slot}
                        disabled={!available}
                        invalid={Boolean(timeError)}
                        onChange={() => onTime(slot)}
                      >
                        <span className="block">{formatClock(slot)}</span>
                        <span className="block text-sm font-normal opacity-80">
                          {available ? `until ${formatClock(toRange(slot, durationMinutes).end)}` : "Taken"}
                        </span>
                      </ChoiceButton>
                    );
                  })}
                </div>
              </fieldset>
            ))}
            <p className="text-base text-muted">All times are Vancouver time.</p>
          </div>
        )}
        <FieldError id="time-error" message={timeError} />
      </div>
    </div>
  );
}
