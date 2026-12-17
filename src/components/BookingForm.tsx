"use client";

import PublicFormProtection, { usePublicFormProtection } from "./PublicFormProtection";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ACTIVITIES,
  EVENT_TYPES,
  isEventType,
  type Activity,
  type EventType,
} from "@/lib/eventOptions";
import {
  endsByMidnight,
  findOverlap,
  toRange,
  type TimeRange,
} from "@/lib/schedule";
import { formatPartyDate, todayString } from "@/lib/bookingDates";
import {
  decodeBookingDraft,
  emptyBookingDraft,
  encodeBookingDraft,
  type BookingDraftState,
} from "@/lib/bookingDraft";
import {
  bookingFieldErrors,
  validateBookingInput,
  type BookingFieldErrors,
} from "@/lib/validation";
import type { BookingDraft } from "@/lib/types";
import BookingConfirmation, { type BookingSummary } from "./BookingConfirmation";
import MonthCalendar from "./MonthCalendar";
import FadeIn from "./motion/FadeIn";
import { ActivityDot, Button, Card, FormError, Textarea } from "./ui";
import TimePicker, { type AvailabilityStatus } from "./booking/TimePicker";
import BookingReceipt, { StepSummary } from "./booking/BookingReceipt";
import { ChoiceButton, FieldError, TextField } from "./booking/fields";

const STEPS = ["Pick a day", "Pick a time", "About the party", "Your details", "Check and send"];
/** Fired by "Book this" buttons elsewhere on the page to choose the event type. */
export const CHOOSE_EVENT = "partiers:choose-event";

interface BookingFormProps {
  defaultParentName?: string;
  defaultContact?: string;
  loggedIn?: boolean;
  blockedDates?: string[];
  initialEventType?: EventType;
}
const subscribeToHydration = () => () => {};

export default function BookingForm(props: BookingFormProps) {
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
  if (!hydrated)
    return (
      <Card className="p-6">
        <p role="status" className="text-lg">Getting the booking form ready…</p>
      </Card>
    );
  return (
    <BookingWizard
      key={props.loggedIn ? props.defaultContact : "guest"}
      {...props}
    />
  );
}

function BookingWizard({
  defaultParentName = "",
  defaultContact = "",
  loggedIn = false,
  blockedDates = [],
  initialEventType,
}: BookingFormProps) {
  const protection = usePublicFormProtection("booking");
  const storageKey = `partiers-booking-draft:v1:${loggedIn ? defaultContact : "guest"}`;
  const [initial] = useState(() => {
    const fresh = () => {
      const state = emptyBookingDraft(defaultParentName, defaultContact);
      if (initialEventType) state.values.eventType = initialEventType;
      return state;
    };
    try {
      const saved = decodeBookingDraft(sessionStorage.getItem(storageKey), todayString());
      if (saved && initialEventType) saved.values.eventType = initialEventType;
      return { form: saved ?? fresh(), restored: Boolean(saved), storageUnavailable: false };
    } catch {
      return { form: fresh(), restored: false, storageUnavailable: true };
    }
  });
  const [form, setForm] = useState(initial.form);
  const { values: draft, step } = form;
  const [storageUnavailable, setStorageUnavailable] = useState(initial.storageUnavailable);
  const [restored, setRestored] = useState(initial.restored);
  const [contactMethod, setContactMethod] = useState<"phone" | "email">(
    draft.contact.includes("@") || (!draft.contact && loggedIn) ? "email" : "phone",
  );
  const [clearPrompt, setClearPrompt] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<BookingFieldErrors>({});
  const [submitted, setSubmitted] = useState<BookingSummary | null>(null);
  const [availabilityVersion, setAvailabilityVersion] = useState(0);
  const [availability, setAvailability] = useState<{
    date: string;
    taken: TimeRange[];
    blocked: boolean;
    failed: boolean;
  } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const errorBox = useRef<HTMLDivElement>(null);
  const shouldFocus = useRef(false);
  const focusInvalid = useRef(false);
  const sending = useRef(false);

  useEffect(() => {
    if (shouldFocus.current) {
      heading.current?.focus({ preventScroll: true });
      top.current?.scrollIntoView?.({ block: "start" });
      shouldFocus.current = false;
    }
  }, [step, submitted]);
  useEffect(() => {
    if (!focusInvalid.current) return;
    focusInvalid.current = false;
    const target = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]:not(:disabled), [data-error-anchor]');
    target?.focus();
  }, [fieldErrors]);
  useEffect(() => {
    if (error) errorBox.current?.focus({ preventScroll: true });
  }, [error]);

  useEffect(() => {
    function choose(event: Event) {
      const type = (event as CustomEvent<unknown>).detail;
      if (!isEventType(type)) return;
      setForm((current) => {
        const next = { ...current, values: { ...current.values, eventType: type } };
        try {
          sessionStorage.setItem(storageKey, encodeBookingDraft(next));
        } catch {
          /* Keeping the choice on screen is enough. */
        }
        return next;
      });
    }
    window.addEventListener(CHOOSE_EVENT, choose);
    return () => window.removeEventListener(CHOOSE_EVENT, choose);
  }, [storageKey]);

  useEffect(() => {
    if (!draft.date || submitted) return;
    const controller = new AbortController();
    fetch(`/api/availability?date=${draft.date}`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error("lookup failed");
        return res.json();
      })
      .then((data: { taken: TimeRange[]; blocked: boolean }) => {
        if (!controller.signal.aborted)
          setAvailability({ date: draft.date, taken: data.taken, blocked: data.blocked, failed: false });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setAvailability({ date: draft.date, taken: [], blocked: false, failed: true });
      });
    return () => controller.abort();
  }, [draft.date, availabilityVersion, submitted]);

  const currentAvailability = availability?.date === draft.date ? availability : null;
  const dateBlocked = blockedDates.includes(draft.date) || Boolean(currentAvailability?.blocked);
  const status: AvailabilityStatus = dateBlocked
    ? "blocked"
    : !currentAvailability
      ? "checking"
      : currentAvailability.failed
        ? "failed"
        : "ready";
  const taken = currentAvailability?.taken ?? [];
  function slotAvailable(time: string) {
    return endsByMidnight(time, draft.durationMinutes) && !findOverlap(toRange(time, draft.durationMinutes), taken);
  }
  const timeUnavailable = Boolean(draft.time) && status === "ready" && !slotAvailable(draft.time);
  const request = validateBookingInput({
    ...draft,
    notes: draft.notes.trim(),
    childAge: Number(draft.childAge),
    numberOfChildren: Number(draft.numberOfChildren),
  });

  function save(next: BookingDraftState) {
    setForm(next);
    try {
      sessionStorage.setItem(storageKey, encodeBookingDraft(next));
    } catch {
      setStorageUnavailable(true);
    }
  }
  function update<K extends keyof BookingDraft>(key: K, value: BookingDraft[K]) {
    setError("");
    setFieldErrors((errors) => {
      if (!errors[key]) return errors;
      const rest = { ...errors };
      delete rest[key];
      return rest;
    });
    save({
      step,
      values: { ...draft, [key]: value, ...(key === "date" ? { time: "" } : {}) },
    });
  }
  function retryAvailability() {
    setAvailability(null);
    setAvailabilityVersion((version) => version + 1);
  }
  function go(nextStep: number) {
    setError("");
    setFieldErrors({});
    setClearPrompt(false);
    shouldFocus.current = true;
    save({ ...form, values: draft, step: nextStep });
  }
  /** Problems with one step, including the ones only the live availability check knows about. */
  function problems(checkStep: number): BookingFieldErrors {
    const errors = bookingFieldErrors(checkStep, draft, todayString());
    if (checkStep === 0 && !errors.date && dateBlocked)
      errors.date = "Sorry, we’re not available that day. Please pick another day.";
    if (checkStep === 1) {
      // The day's availability explains more than "pick a time" does, so it wins.
      if (status === "blocked") errors.time = "Sorry, we’re not available that day. Please pick another day.";
      else if (status === "failed") errors.time = "We couldn’t check which times are free. Please press Try again.";
      else if (status === "checking") errors.time = "Still checking which times are free. Please wait a moment.";
      else if (!errors.time && timeUnavailable) errors.time = "That time is taken now. Please pick another time or a shorter party.";
    }
    return errors;
  }
  function showProblems(atStep: number, errors: BookingFieldErrors) {
    if (atStep !== step) go(atStep);
    focusInvalid.current = true;
    setFieldErrors(errors);
    setError("");
  }
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || busy || (step === 4 && !protection.ready)) return;
    if (step < 4) {
      const errors = problems(step);
      if (Object.keys(errors).length) return showProblems(step, errors);
      go(step + 1);
      return;
    }
    for (let earlier = 0; earlier < 4; earlier++) {
      const errors = problems(earlier);
      if (Object.keys(errors).length) return showProblems(earlier, errors);
    }
    if (!request) {
      setError("Something in your request needs another look. Please use the Edit buttons to check it.");
      return;
    }
    sending.current = true;
    const requestKey = form.requestKey ?? crypto.randomUUID();
    save({ ...form, requestKey });
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": requestKey },
        body: JSON.stringify({ ...request, ...protection.payload(event.currentTarget) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 400) protection.retry();
        if (res.status === 409) {
          retryAvailability();
          go(1);
        }
        throw new Error(data.error || "We couldn’t send your request. Please try again.");
      }
      setSubmitted({ ...request, referenceCode: data.referenceCode });
      shouldFocus.current = true;
      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        /* The request is already safely saved on the server. */
      }
    } catch (reason) {
      setError(
        reason instanceof TypeError || !(reason instanceof Error)
          ? "We couldn’t reach our website. Please check your internet connection and press Send again. Your details are still here."
          : reason.message,
      );
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }
  function reset() {
    protection.retry();
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      setStorageUnavailable(true);
    }
    setForm(emptyBookingDraft(defaultParentName, defaultContact));
    setSubmitted(null);
    setError("");
    setFieldErrors({});
    setRestored(false);
    setClearPrompt(false);
    shouldFocus.current = true;
  }

  if (submitted)
    return <BookingConfirmation summary={submitted} loggedIn={loggedIn} onReset={reset} />;

  const contactIsEmail = contactMethod === "email";
  return (
    <Card className="px-3 py-5 sm:p-8">
      <form ref={formRef} onSubmit={handleSubmit} noValidate aria-labelledby="booking-step-title" className="space-y-6">
        <PublicFormProtection protection={protection} />
        <div ref={top} className="scroll-mt-24">
          <p className="text-base font-semibold text-muted">
            Step {step + 1} of {STEPS.length}
          </p>
          <div aria-hidden="true" className="mt-2 flex gap-1.5">
            {STEPS.map((label, index) => (
              <span key={label} className={`h-2 flex-1 rounded-full ${index <= step ? "bg-primary" : "bg-raised"}`} />
            ))}
          </div>
          <h3
            id="booking-step-title"
            ref={heading}
            tabIndex={-1}
            className="mt-4 rounded-lg text-3xl font-medium"
          >
            {STEPS[step]}
          </h3>
          {(storageUnavailable || restored || step === 0) && (
            <p className="mt-2 text-base text-muted" role="status">
              {storageUnavailable
                ? "Your browser couldn't save your progress. Keep this page open until you send your request."
                : restored
                  ? "Welcome back. We kept what you entered last time. Please check it before sending."
                  : "What you enter is kept in this browser tab, so refreshing or going back won’t lose it."}
            </p>
          )}
        </div>
        {step > 0 && step < 4 && <StepSummary draft={draft} />}
        <fieldset disabled={busy} className="min-w-0 space-y-6">
          <legend className="sr-only">{STEPS[step]}</legend>
          <FadeIn key={step} className="space-y-6">
            {step === 0 && (
              <>
                <p className="text-lg">Which day would you like the party? Days we can’t do are crossed out.</p>
                <div className="max-w-lg">
                  <MonthCalendar
                    flat
                    selectedDate={draft.date}
                    onSelectDate={(value) => update("date", value)}
                    unavailableDates={new Set(blockedDates)}
                  />
                </div>
                {draft.date && !fieldErrors.date && (
                  <p className="text-lg font-semibold" role="status">
                    You picked {formatPartyDate(draft.date, true)}.
                  </p>
                )}
                {fieldErrors.date && (
                  <div data-error-anchor tabIndex={-1}>
                    <FieldError id="date-error" message={fieldErrors.date} />
                  </div>
                )}
              </>
            )}
            {step === 1 && (
              <TimePicker
                durationMinutes={draft.durationMinutes}
                time={draft.time}
                status={status}
                isAvailable={slotAvailable}
                onDuration={(minutes) => update("durationMinutes", minutes)}
                onTime={(time) => update("time", time)}
                onRetry={retryAvailability}
                onPickAnotherDay={() => go(0)}
                durationError={fieldErrors.durationMinutes}
                timeError={fieldErrors.time ?? (timeUnavailable ? "That time doesn’t fit with this length. Please pick another time or a shorter party." : undefined)}
              />
            )}
            {step === 2 && (
              <>
                <fieldset aria-describedby={fieldErrors.eventType ? "eventType-error" : undefined}>
                  <legend className="mb-3 text-lg font-semibold">What kind of party is it?</legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(Object.entries(EVENT_TYPES) as [EventType, string][]).map(([value, label]) => (
                      <ChoiceButton
                        key={value}
                        name="eventType"
                        checked={draft.eventType === value}
                        invalid={Boolean(fieldErrors.eventType)}
                        onChange={() => update("eventType", value)}
                      >
                        {label}
                      </ChoiceButton>
                    ))}
                  </div>
                  <FieldError id="eventType-error" message={fieldErrors.eventType} />
                </fieldset>
                <TextField
                  id="location"
                  label="Where is the party?"
                  hint="A street address, or just the neighbourhood for now."
                  value={draft.location}
                  error={fieldErrors.location}
                  onValueChange={(value) => update("location", value)}
                  maxLength={200}
                  autoComplete="street-address"
                />
                <fieldset>
                  <legend className="mb-1 text-lg font-semibold">Which activities would you like?</legend>
                  <p className="mb-3 text-base text-muted">Pick as many as you like, or none and we’ll suggest some.</p>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {(Object.entries(ACTIVITIES) as [Activity, string][]).map(([value, label]) => {
                      const checked = draft.activities.includes(value);
                      return (
                        <ChoiceButton
                          key={value}
                          type="checkbox"
                          name="activities"
                          checked={checked}
                          onChange={() =>
                            update(
                              "activities",
                              checked ? draft.activities.filter((activity) => activity !== value) : [...draft.activities, value],
                            )
                          }
                        >
                          <span className="flex items-center gap-2">
                            <ActivityDot activity={value} />
                            {label}
                          </span>
                        </ChoiceButton>
                      );
                    })}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="notes" className="mb-1 block text-lg font-semibold">
                    Anything else we should know? <span className="font-normal text-muted">(optional)</span>
                  </label>
                  <p id="notes-hint" className="mb-2 text-base text-muted">Allergies, a theme, favourite games, or anything else.</p>
                  <Textarea
                    id="notes"
                    size="lg"
                    rows={4}
                    maxLength={1000}
                    aria-describedby="notes-hint"
                    value={draft.notes}
                    onChange={(event) => update("notes", event.target.value)}
                  />
                </div>
              </>
            )}
            {step === 3 && (
              <div className="grid gap-6 sm:grid-cols-2">
                <TextField
                  id="parentName"
                  label="Your name"
                  value={draft.parentName}
                  error={fieldErrors.parentName}
                  onValueChange={(value) => update("parentName", value)}
                  maxLength={100}
                  autoComplete="name"
                />
                <div className="sm:col-span-2">
                  <fieldset>
                    <legend className="mb-2 text-lg font-semibold">How should we reach you?</legend>
                    <div className="grid max-w-sm grid-cols-2 gap-2">
                      {(["phone", "email"] as const).map((method) => (
                        <ChoiceButton
                          key={method}
                          name="contactMethod"
                          checked={contactMethod === method}
                          onChange={() => {
                            setContactMethod(method);
                            if (draft.contact && draft.contact.includes("@") !== (method === "email")) update("contact", "");
                          }}
                        >
                          {method === "phone" ? "Phone" : "Email"}
                        </ChoiceButton>
                      ))}
                    </div>
                  </fieldset>
                  <TextField
                    key={contactMethod}
                    id="contact"
                    className="mt-4 sm:max-w-md"
                    label={contactIsEmail ? "Email address" : "Phone number"}
                    hint="We’ll only use it to talk about your party."
                    type={contactIsEmail ? "email" : "tel"}
                    inputMode={contactIsEmail ? "email" : "tel"}
                    autoComplete={contactIsEmail ? "email" : "tel"}
                    spellCheck={false}
                    value={draft.contact}
                    error={fieldErrors.contact}
                    onValueChange={(value) => update("contact", value)}
                    maxLength={150}
                  />
                </div>
                <TextField
                  id="childName"
                  label="Child’s name"
                  hint="The birthday child, or one of the kids."
                  value={draft.childName}
                  error={fieldErrors.childName}
                  onValueChange={(value) => update("childName", value)}
                  maxLength={100}
                  autoComplete="off"
                />
                <TextField
                  id="childAge"
                  label="Child’s age"
                  hint="In years. Use 0 for a baby."
                  value={draft.childAge}
                  error={fieldErrors.childAge}
                  onValueChange={(value) => update("childAge", value)}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={2}
                  autoComplete="off"
                />
                <TextField
                  id="numberOfChildren"
                  label="How many children in all?"
                  hint="Counting the birthday child. 1 to 50."
                  value={draft.numberOfChildren}
                  error={fieldErrors.numberOfChildren}
                  onValueChange={(value) => update("numberOfChildren", value)}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={2}
                  autoComplete="off"
                />
              </div>
            )}
            {step === 4 && (
              <>
                <p className="text-lg">
                  Here’s your request. Nothing is booked and nothing is paid until we contact you to confirm.
                </p>
                {status === "checking" && <p role="status" className="text-base text-muted">Checking the time is still free…</p>}
                {(status === "failed" || status === "blocked" || timeUnavailable) && (
                  <div role="alert" className="space-y-3 rounded-xl border-2 border-danger/40 bg-danger-soft p-4">
                    <p className="text-base text-danger">
                      {status === "failed"
                        ? "We couldn’t check the time is still free."
                        : status === "blocked"
                          ? "Sorry, we’re not available that day any more. Please pick another day."
                          : "That time was taken a moment ago. Please pick another time."}
                    </p>
                    {status === "failed" ? (
                      <Button variant="secondary" onClick={retryAvailability}>Try again</Button>
                    ) : (
                      <Button variant="secondary" onClick={() => go(status === "blocked" ? 0 : 1)}>
                        {status === "blocked" ? "Pick another day" : "Pick another time"}
                      </Button>
                    )}
                  </div>
                )}
                <BookingReceipt draft={draft} onEdit={go} />
              </>
            )}
          </FadeIn>
          {error && (
            <div ref={errorBox} tabIndex={-1}>
              <FormError role="alert" className="text-base">{error}</FormError>
            </div>
          )}
          <div className="flex flex-col-reverse gap-3 border-t border-card-border pt-6 sm:flex-row sm:items-center">
            {step > 0 && (
              <Button variant="secondary" size="lg" onClick={() => go(step - 1)}>
                <span aria-hidden="true">←</span>&nbsp;Back
              </Button>
            )}
            <Button
              type="submit"
              size="lg"
              className="sm:ml-auto sm:min-w-56"
              disabled={busy || (step === 4 && (status !== "ready" || timeUnavailable || !protection.ready))}
            >
              {busy ? "Sending your request…" : step === 4 ? "Send my request" : "Next"}
            </Button>
          </div>
        </fieldset>
        <div className="pt-2 text-base">
          {clearPrompt ? (
            <div className="space-y-3 rounded-xl border-2 border-card-border p-4" role="group" aria-labelledby="clear-question">
              <p id="clear-question" className="font-medium">Clear everything you’ve entered and start again?</p>
              <div className="flex flex-wrap gap-3">
                <Button variant="secondary" size="sm" autoFocus onClick={() => setClearPrompt(false)}>
                  No, keep it
                </Button>
                <Button variant="danger" size="sm" disabled={busy} onClick={reset}>
                  Yes, clear it
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="inline-flex min-h-11 items-center text-muted underline underline-offset-4 hover:text-foreground"
              disabled={busy}
              onClick={() => setClearPrompt(true)}
            >
              Start over
            </button>
          )}
        </div>
      </form>
    </Card>
  );
}
