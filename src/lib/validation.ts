import { isActivity, isEventType } from "./eventOptions";
import { endsByMidnight, isBookableStartTime, isDuration } from "./schedule";
import type { BookingDraft } from "./types";
import { PUBLIC_FORM_KINDS, type PublicFormKind } from "./publicFormRules";

// Validate public form fields before business logic or database writes.

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9\s().-]{1,30}$/;

export function validatePublicFormKind(value: unknown): PublicFormKind | null {
  return typeof value === "string" && PUBLIC_FORM_KINDS.includes(value as PublicFormKind)
    ? value as PublicFormKind : null;
}

export function validatePublicFormInput(body: unknown): string | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const value = body as Record<string, unknown>;
  return value.website === "" && typeof value.formToken === "string"
    && value.formToken.length > 0 && value.formToken.length <= 200 ? value.formToken : null;
}

export function cleanString(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > maxLength) return null;
  return trimmed;
}

export function validateBookingInput(body: unknown) {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;

  const parentName = cleanString(b.parentName, 100);
  const contact = cleanString(b.contact, 150);
  const childName = cleanString(b.childName, 100);
  const date = cleanString(b.date, 10);
  const time = cleanString(b.time, 5);
  const notesRaw = b.notes === undefined || b.notes === null ? "" : b.notes;
  const notes = cleanString(notesRaw, 1000) ?? (notesRaw === "" ? "" : null);

  const childAge = Number(b.childAge);
  const numberOfChildren = Number(b.numberOfChildren);
  const durationMinutes = Number(b.durationMinutes);
  const eventType = b.eventType;
  const location = cleanString(b.location, 200);
  const activitiesRaw = b.activities === undefined || b.activities === null ? [] : b.activities;

  if (!parentName || !contact || !childName || !date || !time) return null;
  if (notes === null) return null;
  if (!isDateString(date) || !isBookableStartTime(time)) return null;
  if (!isValidContact(contact)) return null;
  if (b.childAge === "" || b.childAge === null || typeof b.childAge === "boolean") return null;
  if (!Number.isInteger(childAge) || childAge < 0 || childAge > 17) return null;
  if (!Number.isInteger(numberOfChildren) || numberOfChildren < 1 || numberOfChildren > 50) {
    return null;
  }
  if (!isDuration(durationMinutes) || !endsByMidnight(time, durationMinutes)) return null;
  if (!isEventType(eventType) || !location) return null;
  if (!Array.isArray(activitiesRaw) || !activitiesRaw.every(isActivity)) return null;
  const activities = [...new Set(activitiesRaw)];

  return {
    parentName,
    contact,
    childName,
    childAge,
    numberOfChildren,
    date,
    time,
    durationMinutes,
    eventType,
    location,
    activities,
    notes,
  };
}

export function validateReviewInput(body: unknown) {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;

  const name = cleanString(b.name, 100);
  const comment = cleanString(b.comment, 1000);
  const rating = Number(b.rating);

  if (!name || !comment) return null;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return null;

  return { name, comment, rating };
}

export function validateSignupInput(body: unknown) {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;

  const name = cleanString(b.name, 100);
  const email = cleanString(b.email, 200);
  const password = typeof b.password === "string" ? b.password : null;

  if (!name || !email || !password) return null;
  if (!EMAIL_RE.test(email)) return null;
  if (password.length < 8 || password.length > 200) return null;

  return { name, email, password };
}

export function validateLoginInput(body: unknown) {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;

  const email = cleanString(b.email, 200);
  const password = typeof b.password === "string" ? b.password : null;

  if (!email || !password) return null;

  return { email, password };
}

/** Phone is optional: an empty string clears it. */
export function validateProfileInput(body: unknown) {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;

  const name = cleanString(b.name, 100);
  if (!name) return null;

  const phoneRaw = b.phone === undefined || b.phone === null ? "" : b.phone;
  if (typeof phoneRaw !== "string") return null;
  const phone = phoneRaw.trim();
  if (phone !== "") {
    if (!PHONE_RE.test(phone)) return null;
    const digits = phone.replace(/\D/g, "").length;
    if (digits < 7 || digits > 15) return null;
  }

  return { name, phone };
}

export function validateChangePasswordInput(body: unknown) {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;

  const currentPassword = typeof b.currentPassword === "string" ? b.currentPassword : null;
  const newPassword = typeof b.newPassword === "string" ? b.newPassword : null;

  if (!currentPassword || !newPassword) return null;
  if (newPassword.length < 8 || newPassword.length > 200) return null;

  return { currentPassword, newPassword };
}

/**
 * Where to send someone after login/signup. Only same-site paths are
 * allowed: "//evil.com" and "/\evil.com" are treated by browsers as other
 * sites, so anything that isn't a plain "/path" falls back to null.
 */
export function safeNextPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (value.length === 0 || value.length > 200) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  if (/[\\\s\x00-\x1f]/.test(value)) return null;
  return value;
}

export function isDateString(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_RE.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Admin: block a date, with an optional private note. */
export function validateBlockDateInput(body: unknown) {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;

  if (!isDateString(b.date)) return null;
  const reasonRaw = b.reason === undefined || b.reason === null ? "" : b.reason;
  const reason = cleanString(reasonRaw, 100) ?? (reasonRaw === "" ? "" : null);
  if (reason === null) return null;

  return { date: b.date, reason };
}

export function validateAdminNotesInput(body: unknown) {
  if (typeof body !== "object" || body === null) return null;
  const notes = (body as Record<string, unknown>).adminNotes;
  if (typeof notes !== "string" || notes.length > 5000) return null;
  return { adminNotes: notes.trim() };
}

export function validateAdminBookingStatusInput(body: unknown): {
  id: string; status: "confirmed" | "declined" | "cancelled"; force: boolean;
} | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  if (typeof b.id !== "string" || !/^[a-f\d]{24}$/i.test(b.id)) return null;
  if (b.status !== "confirmed" && b.status !== "declined" && b.status !== "cancelled") return null;
  if (b.force !== undefined && typeof b.force !== "boolean") return null;
  return { id: b.id, status: b.status, force: b.force === true };
}

export function isValidContact(value: string): boolean {
  const contact = value.trim();
  if (EMAIL_RE.test(contact)) return true;
  if (!PHONE_RE.test(contact)) return false;
  const digits = contact.replace(/\D/g, "").length;
  return digits >= 7 && digits <= 15;
}

export type BookingFieldErrors = Partial<Record<keyof BookingDraft, string>>;

function wholeNumberIn(value: string, min: number, max: number): boolean {
  const number = Number(value);
  return value.trim() !== "" && Number.isInteger(number) && number >= min && number <= max;
}

/**
 * Plain-language problems with one step of the booking form, keyed by field
 * so each message can sit next to its field. The API re-checks everything.
 */
export function bookingFieldErrors(step: number, draft: BookingDraft, today: string): BookingFieldErrors {
  const errors: BookingFieldErrors = {};
  if (step === 0 && (!isDateString(draft.date) || draft.date < today)) {
    errors.date = "Please pick a day on the calendar, today or later.";
  }
  if (step === 1) {
    if (!isDuration(draft.durationMinutes) || (draft.time && !endsByMidnight(draft.time, draft.durationMinutes)))
      errors.durationMinutes = "Please choose how long the party should be.";
    if (!isBookableStartTime(draft.time)) errors.time = "Please pick a start time.";
  }
  if (step === 2) {
    if (!isEventType(draft.eventType)) errors.eventType = "Please choose what kind of party it is.";
    if (!cleanString(draft.location, 200))
      errors.location = "Please tell us where the party is. A street address or neighbourhood is fine.";
    if (!draft.activities.every(isActivity)) errors.activities = "Please choose activities from the list.";
    if (draft.notes.length > 1000) errors.notes = "Please keep your note under 1,000 characters.";
  }
  if (step === 3) {
    if (!cleanString(draft.parentName, 100)) errors.parentName = "Please enter your name.";
    if (!cleanString(draft.contact, 150)) errors.contact = "Please enter a phone number or email so we can reach you.";
    else if (!isValidContact(draft.contact))
      errors.contact = "That doesn’t look like a phone number or email. Please check it.";
    if (!cleanString(draft.childName, 100)) errors.childName = "Please enter the birthday child’s (or main child’s) name.";
    if (!wholeNumberIn(draft.childAge, 0, 17)) errors.childAge = "Please enter an age from 0 to 17.";
    if (!wholeNumberIn(draft.numberOfChildren, 1, 50))
      errors.numberOfChildren = "Please enter how many children, from 1 to 50.";
  }
  return errors;
}

/** The first problem with a step, or null when the step is complete. */
export function validateBookingStep(step: number, draft: BookingDraft, today: string): string | null {
  return Object.values(bookingFieldErrors(step, draft, today))[0] ?? null;
}
