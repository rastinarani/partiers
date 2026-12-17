# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Grandparents and older relatives** booking a party for a grandchild. They may
  have weaker eyesight, less steady hands, and little patience for clever UI.
  They need big text, big targets, plain words and the feeling that nothing can
  go wrong by accident.
- **Busy parents** booking on a phone between other things. They need to get from
  "I want a party" to "request sent" fast, and to pick up where they left off.
- **Nikki and Manna** (the owners) confirm or decline requests from the admin
  dashboard.

## Product Purpose

Partiers lets families in Metro Vancouver request kids' party entertainment
(games, crafts, face painting, balloon animals, scavenger hunts) from Nikki
Mazloomi and Manna Ghahremani. A family picks a date and time, describes the
event, and sends a request. Nothing is booked until the owners confirm, and
payment is cash or e-transfer arranged in person. Success means a first-time
visitor, of any age, sends a correct request without help.

## Positioning

Two named, real people run every party themselves. It is a small local service,
not a marketplace or agency.

## Operating Context

- Visitors arrive from word of mouth and shared links, often on a phone.
- Party dates and times are always Metro Vancouver time (America/Vancouver).
- Start times are offered 9:00 AM to 6:00 PM (owner decision, 2026-12-16), in
  30-minute steps, set in one config value.
- Contact: phone 778 580 8235 and email nikkitheawesome@gmail.com (owner,
  2026-12-16). Replies usually within a day (`REPLY_TIME`).
- Nikki and Manna are both twelve; it's a small, informal business. Keep the
  site simple and friendly rather than formal or legalistic.

## Capabilities and Constraints

- Five-step booking request (date, time, event details, contact info, review),
  with a saved draft per browser tab.
- Customer accounts (optional), reviews with owner approval, admin dashboard.
- No payments, no prices on the site.
- Light theme only.

## Brand Commitments

- Name: Partiers. Voice: warm, plain, friendly, like a neighbour; never babyish
  or salesy.
- Drawn portraits of Nikki and Manna exist (`src/components/ui/Portrait.tsx`).
- Activity marker colours (games, crafts, face painting, balloons, hunt).

## Evidence on Hand

- No reviews yet. Do not invent reviews, names, ratings, counts, prices, years
  in business or "trusted by" claims.
- No real event photos yet.

## Product Principles

1. Booking is the one obvious action on every page.
2. Nothing surprising: plain words, a visible summary of choices, confirmation
   before anything destructive.
3. Honest by default: examples are labelled as examples, empty states invite
   rather than fake.
4. Comfortable for older eyes and hands first; everyone else benefits.

## Accessibility & Inclusion

WCAG 2.2 AA minimum, AAA contrast on main text. 18px base text, 44px minimum
targets, a remembered "Larger text" option, full keyboard use, reduced motion
respected.
