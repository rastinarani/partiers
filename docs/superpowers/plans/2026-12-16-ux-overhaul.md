# UX Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Partiers easy and reassuring for older visitors and busy parents, with booking as the boldest action on every page, without losing any existing feature.

**Architecture:** Refinement of the incumbent Next.js 16 app (paper palette, violet primary, Bricolage display + Geist). Business rules move into small config modules (`schedule.ts` business hours, `siteContact.ts`) used by both the browser and the API. The booking wizard keeps its five steps and draft format; its step-1/step-2 UI and error display are rebuilt.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind v4, MongoDB driver, Vitest + Testing Library, Playwright + axe for browser checks.

**Spec:** the owner's request of 2026-12-16 (sections 0–7) plus `docs/superpowers/specs/2026-12-16-ux-overhaul-findings.md` and `PRODUCT.md`.

## Global Constraints

- Owner decisions (2026-12-16): start times **9:00 AM – 6:00 PM** in 30-minute steps, one config value; public email **nikkitheawesome@gmail.com**; keep footer Admin link; no phone number yet (TODO for owner, click-to-call when set).
- Never change admin accounts or the admin username `nikkitheawsome`.
- No invented reviews, names, ratings, prices, stats, years, reply-time promises.
- Booking is the only filled, brightly coloured button; other actions are outlined or ink.
- Base font 18px; inputs ≥16px rendered; targets ≥44×44px (calendar days ≥48px).
- All party dates/times in America/Vancouver.
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` pass before every commit. Branch `ux-overhaul`; never push or merge.
- Animations off under `prefers-reduced-motion`.

## Review Focus

1. A saved draft from before this change holding a 7:00 PM start time → draft restores to the time step with no time chosen, not a crash or a silently invalid request. (Task 2 test: `decodeBookingDraft` drops out-of-hours time.)
2. Contact typed as "604 555 0101" vs "a@b.co" vs "call me" → first two accepted by browser and API, the third rejected with a plain message. (Task 2 tests.)
3. A visitor just after midnight Vancouver time (07:30 UTC) → "today" is the Vancouver date and the previous day is blocked. (Task 6 test on `todayString`.)
4. "Book this" on a comparison card while a draft already has an event type → the chosen type replaces it and the visitor lands on the form. (Task 4 browser check.)
5. Larger-text setting on a 320px phone → header still fits, no sideways scroll. (Task 3 browser check.)

---

### Task 1: Booking is the star (home order, example card, sticky bar, book buttons)

**Files:** Modify `src/app/(home)/page.tsx`, `src/components/HomeHero.tsx`, `src/components/Navigation.tsx`, `src/app/layout.tsx`, `src/app/about/page.tsx`, `src/app/reviews/page.tsx`, `src/components/ui/Button.tsx`. Create `src/components/StickyBookBar.tsx`.

**Interfaces:** Produces `buttonClasses({ variant: "ink" })` (filled dark, not bright) and `<StickyBookBar />` (client; phones only; hidden while `#booking` is on screen, and never shown on `/admin*`, `/login`, `/signup`).

- [ ] Home order: Hero → Booking → What's included → How it works → Team → Reviews → FAQ → final CTA.
- [ ] Hero: one large primary "Book a party" (`#booking`), secondary text link; hero card labelled "Example party", status text "Example" not "Confirmed".
- [ ] Sticky bar uses `env(safe-area-inset-bottom)`; layout adds bottom padding on phones so the bar never covers the footer.
- [ ] Nav button text "Book a party"; About/Reviews/Account each show a primary "Book a party".
- [ ] Non-booking submit buttons (review, login, signup, profile) use `ink`.
- [ ] Verify + commit "Booking: move form up, label example card, add sticky book bar".

### Task 2: Booking wizard

**Files:** Modify `src/lib/schedule.ts`, `src/lib/validation.ts`, `src/lib/bookingDraft.ts`, `src/lib/calendarLinks.ts`, `src/components/BookingForm.tsx`, `src/components/MonthCalendar.tsx`, `src/components/BookingConfirmation.tsx`, `src/components/AddToCalendar.tsx`. Create `src/components/booking/TimePicker.tsx`, `src/components/booking/BookingReceipt.tsx`, `src/components/booking/StepSummary.tsx`. Tests in `src/lib/schedule.test.ts`, `src/lib/validation.test.ts`, `src/lib/bookingDraft.test.ts`, `src/lib/calendarLinks.test.ts`, `src/components/BookingForm.test.tsx`.

**Interfaces (produces):**
- `BUSINESS_HOURS = { firstStart: "09:00", lastStart: "18:00", stepMinutes: 30 }`
- `startTimes(): string[]` → `["09:00", …, "18:00"]` (19 items)
- `isBookableStartTime(time: string): boolean`
- `dayPart(time: string): "Morning" | "Afternoon" | "Evening"` (before 12:00 / before 17:00 / else)
- `isValidContact(value: string): boolean` (email, or phone with 7–15 digits)
- `bookingFieldErrors(step, draft, today): Partial<Record<keyof BookingDraft, string>>`; `validateBookingStep` returns its first message.
- `icsContent(booking, now, { tentative?: boolean })` adds `STATUS:TENTATIVE` and "Requested: " title prefix.

- [ ] Tests first: `startTimes()` length 19, first "09:00", last "18:00"; `isBookableStartTime("18:30") === false`, `("08:30") === false`, `("13:30") === true`; `dayPart("11:30")==="Morning"`, `("12:00")==="Afternoon"`, `("17:00")==="Evening"`; `validateBookingInput` rejects time "19:00" and contact "call me", accepts "604 555 0101" and "a@b.co"; `bookingFieldErrors(3, {...contact:""})` has key `contact`; decoding a v1 draft with time "19:00" at step 4 returns step 1 and `time: ""`; tentative ICS contains `STATUS:TENTATIVE`.
- [ ] Calendar: day buttons ≥48px, visible "Previous"/"Next" month buttons with text, selected = filled + bold + check mark, today = "Today" text under the number, unavailable = strike-through + "not available" in label; legend under the grid; flat (no nested card) when embedded.
- [ ] Time step: duration as big buttons; start times as big radio buttons in Morning/Afternoon/Evening groups; booked/too-late times shown with "Taken" text and disabled; while checking show a skeleton with "Checking which times are free…" and no buttons; on failure a retry button.
- [ ] Step summary line at the top of steps 2–5: e.g. "Thursday, December 17 · 2:00 – 4:00 PM · Birthday party".
- [ ] Field-level errors (`aria-invalid`, `aria-describedby`), focus first invalid field; contact method toggle Phone/Email switching `type`, `inputMode`, `autoComplete`; age and children `inputMode="numeric"`.
- [ ] Review step = receipt with an "Edit" button beside each part.
- [ ] Confirmation: big heading, reference code, numbered "What happens next" with contact, add-to-calendar (Google + .ics, tentative), confetti only without reduced motion.
- [ ] Clear draft: confirmation stays, targets ≥44px, separated from Next/Back.
- [ ] Verify + commit "Booking wizard: big calendar, time buttons, business hours, summaries, field errors, receipt".

### Task 3: Readability for older eyes and hands

**Files:** `src/app/globals.css`, `src/app/layout.tsx`, `src/components/NavBar.tsx`, create `src/components/TextSizeToggle.tsx`; sweep `text-xs`/`text-sm` + `text-muted` in public pages and `Footer.tsx`, `ui/Field.tsx`, `StarRating.tsx`.

- [ ] Root font-size 112.5% (18px), `data-text-size="large"` → 125%; inline head script applies the saved choice before paint (`localStorage["partiers-text-size"]`); toggle button labelled "Larger text" with `aria-pressed`.
- [ ] `--muted` darkened to ≥7:1 on `--background`; focus ring 3px.
- [ ] Footer links, nav links, stars, FAQ summaries ≥44px.
- [ ] Verify at 320px with larger text on; commit "Readability: 18px text, larger-text toggle, contrast, tap targets".

### Task 4: Helpful extras

**Files:** `src/components/HomeSections.tsx`, create `src/lib/siteContact.ts`, `src/components/BookThisButton.tsx`, `src/components/ContactInstead.tsx`; `src/app/(home)/page.tsx`, `BookingForm.tsx`.

**Interfaces:** `SITE_EMAIL = "nikkitheawesome@gmail.com"`, `SITE_PHONE: string | null = null`; booking prefill via `window` event `"partiers:choose-event"` with `detail: EventType`, plus `/?event=<type>#booking` fallback read by the home page and passed as `initialEventType`.

- [ ] "What's included" comparison of Birthday / Playdate / Family gathering (best for, activities families often pick) with "Book this" per column; replaces icon-tile grid.
- [ ] "Rather talk to a person?" box next to the form (email; phone when set).
- [ ] FAQ rows ≥56px, 18px text, plus "Can I just email you?" entry.
- [ ] Commit "Add what's-included comparison, contact option, bigger FAQ".

### Task 5: Honesty

- [ ] Reviews empty state (home + /reviews) invites a first review; fix h1→h3 skip; reviews look good with content (verified with a temporary review removed afterwards).
- [ ] Footer and all public copy use `SITE_EMAIL`; update `scripts/check-navigation.mjs`.
- [ ] Commit "Honest empty states and corrected contact email".

### Task 6: Vibe-coded bug sweep

- [ ] Viewport export with `viewportFit: "cover"`; no `100vh`.
- [ ] Test: `todayString(new Date("2026-12-17T07:30:00Z")) === "2026-12-16"`, and across DST (`2026-03-08T10:30Z` → "2026-03-08").
- [ ] Server dates formatted with `timeZone: SERVICE_TIME_ZONE` (reviews month).
- [ ] Mobile menu: Escape, outside tap, focus trap, scroll lock checked in browser.
- [ ] Designed loading/404/error pages carry a booking path; no console noise; SEO metadata intact.
- [ ] Remove eyebrow labels and nested cards flagged by impeccable.
- [ ] Security check: no secrets in client bundle or git; every `api/admin/*` and `api/account/*` route verifies its session itself; honeypot still rejects; no raw HTML from user input; double-submit and network-failure states still work.
- [ ] Commit "Fix sweep: viewport, time zones, headings, AI-template leftovers".

### Task 7: Copy, polish and final verification

- [ ] unslop pass on visible copy; impeccable polish; web-design-guidelines review fixes; vercel-react-best-practices check.
- [ ] Playwright: full booking flow at 375×812 and 1440×900 (reduced motion on and off), screenshots, console, axe; widths 320/375/414/768/1024/1440 + 812×375 landscape with no sideways scroll; remove test bookings from MongoDB.
- [ ] ROADMAP progress log line; final commit.
