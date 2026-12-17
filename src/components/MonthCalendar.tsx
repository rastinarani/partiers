"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { todayString } from "@/lib/bookingDates";
import FadeIn from "./motion/FadeIn";
import { Card, Icon } from "./ui";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

interface MonthCalendarProps {
  selectedDate?: string; // "YYYY-MM-DD"
  onSelectDate: (date: string) => void;
  /** Dates that should show a small marker dot, e.g. confirmed bookings. */
  markedDates?: Set<string>;
  /** Disable dates before today. Defaults to true. */
  disablePast?: boolean;
  /** Dates shown crossed out, e.g. blocked days. */
  unavailableDates?: Set<string>;
  /** Whether crossed-out dates can still be clicked (admins can). Defaults to false. */
  allowSelectingUnavailable?: boolean;
  /** Drop the card border, for use inside another card. */
  flat?: boolean;
}

export default function MonthCalendar({
  selectedDate,
  onSelectDate,
  markedDates,
  disablePast = true,
  unavailableDates,
  allowSelectingUnavailable = false,
  flat = false,
}: MonthCalendarProps) {
  const initial = new Date(`${selectedDate || todayString()}T00:00:00`);
  const [viewDate, setViewDate] = useState(new Date(initial.getFullYear(), initial.getMonth(), 1));
  const [focusedDate, setFocusedDate] = useState(toDateKey(initial));
  const dayButtons = useRef(new Map<string, HTMLButtonElement>());
  const shouldFocus = useRef(false);
  const id = useId();

  useEffect(() => {
    if (shouldFocus.current) {
      dayButtons.current.get(focusedDate)?.focus();
      shouldFocus.current = false;
    }
  }, [focusedDate, viewDate]);

  const today = new Date(`${todayString()}T00:00:00`);
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startWeekday = firstOfMonth.getDay();

  const cells: Array<{ date: Date; inMonth: boolean }> = [];
  for (let i = 0; i < startWeekday; i++) {
    const d = new Date(year, month, 1 - (startWeekday - i));
    cells.push({ date: d, inMonth: false });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ date: new Date(year, month, day), inMonth: true });
  }
  while (cells.length % 7 !== 0) {
    const last = cells[cells.length - 1].date;
    cells.push({ date: new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1), inMonth: false });
  }

  const monthLabel = viewDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  function selectable(date: Date) {
    return (!disablePast || startOfDay(date) >= today)
      && (allowSelectingUnavailable || !unavailableDates?.has(toDateKey(date)));
  }
  const availableKeys = cells.filter(({ date, inMonth }) => inMonth && selectable(date)).map(({ date }) => toDateKey(date));
  const tabDate = availableKeys.includes(focusedDate) ? focusedDate
    : selectedDate && availableKeys.includes(selectedDate) ? selectedDate : availableKeys[0];

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, date: Date) {
    const target = new Date(date);
    let direction = 1;
    switch (event.key) {
      case "ArrowLeft": target.setDate(date.getDate() - 1); direction = -1; break;
      case "ArrowRight": target.setDate(date.getDate() + 1); break;
      case "ArrowUp": target.setDate(date.getDate() - 7); direction = -1; break;
      case "ArrowDown": target.setDate(date.getDate() + 7); break;
      case "Home": target.setDate(date.getDate() - date.getDay()); break;
      case "End": target.setDate(date.getDate() + 6 - date.getDay()); direction = -1; break;
      case "PageUp":
      case "PageDown": {
        direction = event.key === "PageUp" ? -1 : 1;
        target.setDate(1);
        target.setMonth(date.getMonth() + direction);
        target.setDate(Math.min(date.getDate(), new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()));
        break;
      }
      default: return;
    }
    event.preventDefault();
    if (disablePast && startOfDay(target) < today) {
      if (direction < 0) return;
      target.setTime(today.getTime());
    }
    // Skip unavailable dates without trapping keyboard users in an empty month.
    for (let skipped = 0; skipped <= (unavailableDates?.size ?? 0); skipped++) {
      if (disablePast && startOfDay(target) < today) return;
      if (selectable(target)) {
        shouldFocus.current = true;
        setFocusedDate(toDateKey(target));
        if (target.getFullYear() !== year || target.getMonth() !== month)
          setViewDate(new Date(target.getFullYear(), target.getMonth(), 1));
        return;
      }
      target.setDate(target.getDate() + direction);
    }
  }

  function renderDay({ date, inMonth }: { date: Date; inMonth: boolean }) {
    const key = toDateKey(date);
    const isToday = key === toDateKey(today);
    const isSelected = key === selectedDate;
    const isPast = disablePast && startOfDay(date) < today;
    const isMarked = markedDates?.has(key);
    const isUnavailable = inMonth && Boolean(unavailableDates?.has(key));
    const disabled = !inMonth || !selectable(date);

    const status = [
      isSelected && "chosen",
      isToday && "today",
      isUnavailable && "not available",
      isPast && inMonth && "past",
      isMarked && "confirmed events",
    ].filter(Boolean).join(", ");

    return (
      <div key={key} role="gridcell" aria-selected={isSelected}>
        <button
          ref={(element) => {
            if (element) dayButtons.current.set(key, element);
            else dayButtons.current.delete(key);
          }}
          type="button"
          disabled={disabled}
          tabIndex={key === tabDate ? 0 : -1}
          aria-pressed={isSelected}
          aria-current={isToday ? "date" : undefined}
          onFocus={() => setFocusedDate(key)}
          onKeyDown={(event) => moveFocus(event, date)}
          onClick={() => onSelectDate(key)}
          aria-label={`${isToday ? `${date.getDate()} Today, ` : ""}${date.toLocaleDateString("en-CA", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}${status ? ` (${status})` : ""}`}
          className={[
            "relative flex min-h-12 w-full flex-col items-center justify-center rounded-lg text-lg leading-none tabular-nums transition-colors",
            !inMonth ? "invisible" : "",
            isPast && inMonth ? "text-muted/60 cursor-not-allowed" : "",
            isUnavailable && !isSelected ? "bg-raised text-muted line-through decoration-2" : "",
            isUnavailable && disabled ? "cursor-not-allowed" : "",
            !disabled && !isSelected ? "font-medium hover:bg-raised" : "",
            isSelected ? "bg-primary font-semibold text-white ring-2 ring-primary ring-offset-2 ring-offset-card" : "",
            isToday && !isSelected ? "ring-2 ring-foreground/70" : "",
          ].join(" ")}
        >
          {isSelected && <Icon name="check" size={14} className="absolute right-1 top-1" />}
          {date.getDate()}
          {isToday && <span className="mt-0.5 text-[0.75rem] font-bold no-underline">{" "}Today</span>}
          {isMarked && (
            <span
              className={[
                "absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full",
                isSelected ? "bg-white" : "bg-accent-foreground",
              ].join(" ")}
            />
          )}
        </button>
      </div>
    );
  }

  const monthButton = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-field-border bg-card px-3 text-base font-medium hover:border-foreground hover:bg-raised";
  const Wrapper = flat ? "div" : Card;
  return (
    <Wrapper className={flat ? "" : "p-3 sm:p-4"}>
      <p id={`${id}-month`} className="font-display text-center text-2xl font-medium" aria-live="polite" aria-atomic="true">{monthLabel}</p>
      <div className="mb-4 mt-3 flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={() => setViewDate(new Date(year, month - 1, 1))} className={monthButton} aria-label="Previous month">
          <span aria-hidden="true">←</span> Previous
        </button>
        <button type="button" onClick={() => setViewDate(new Date(year, month + 1, 1))} className={monthButton} aria-label="Next month">
          Next <span aria-hidden="true">→</span>
        </button>
      </div>

      <p id={`${id}-help`} className="sr-only">
        Use arrow keys to move between available dates. Enter or Space selects a date.
        Home and End move within the week. Page Up and Page Down change month.
      </p>
      <div role="grid" aria-labelledby={`${id}-month`} aria-describedby={`${id}-help`}>
        <div role="row" className="grid grid-cols-7 gap-0.5 text-center text-base font-semibold text-muted sm:gap-1">
          {WEEKDAYS.map((label) => (
            <div key={label} role="columnheader" aria-label={label} className="py-1">{label.slice(0, 3)}</div>
          ))}
        </div>
        <FadeIn key={`${year}-${month}`} className="grid gap-0.5 sm:gap-1">
          {Array.from({ length: cells.length / 7 }, (_, week) => (
            <div key={week} role="row" className="grid grid-cols-7 gap-0.5 sm:gap-1">
              {cells.slice(week * 7, week * 7 + 7).map(renderDay)}
            </div>
          ))}
        </FadeIn>
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-base text-muted" aria-label="What the calendar shows">
        <li className="flex items-center gap-2"><span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded bg-primary text-white"><Icon name="check" size={14} /></span>Chosen</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="h-6 w-6 rounded ring-2 ring-inset ring-foreground/70" />Today</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded bg-raised text-sm line-through">9</span>Not available</li>
        {markedDates && <li className="flex items-center gap-2"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent-foreground" />Confirmed events</li>}
      </ul>
    </Wrapper>
  );
}
