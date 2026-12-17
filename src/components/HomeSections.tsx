import Link from "next/link";
import type { Review } from "@/lib/types";
import StarRating from "./StarRating";
import FadeIn from "./motion/FadeIn";
import { ACTIVITIES, type Activity } from "@/lib/eventOptions";
import type { EventType } from "@/lib/eventOptions";
import { REPLY_TIME, SITE_EMAIL, SITE_PHONE } from "@/lib/siteContact";
import BookThisButton from "./BookThisButton";
import { ActivityDot, buttonClasses, Card, Icon, Portrait } from "./ui";

const partyTypes: { type: EventType; title: string; bestFor: string; picks: Activity[] }[] = [
  {
    type: "birthday",
    title: "Birthday party",
    bestFor: "Celebrating one child with their friends, with plenty of ideas for the birthday kid.",
    picks: ["games", "crafts", "scavengerHunt"],
  },
  {
    type: "playdate",
    title: "Playdate",
    bestFor: "A small get-together, with activities chosen around the children’s ages and interests.",
    picks: ["crafts", "games"],
  },
  {
    type: "family",
    title: "Family gathering",
    bestFor: "Keeping the kids busy and happy while cousins, friends and family catch up.",
    picks: ["games", "facePainting", "balloonAnimals"],
  },
];

const everyParty = [
  "We bring the games and supplies, or use what you have at home",
  "Activities planned around your kids’ ages",
  "You choose the activities, or we suggest some",
  "Cash or e-transfer, arranged with you directly",
];

const questions = [
  {
    question: "What ages are the activities for?",
    answer:
      "Tell us the children’s ages when you request a booking. We’ll discuss which activities suit your group before confirming.",
  },
  {
    question: "How many children can I include?",
    answer:
      "The request form accepts groups of 1–50 children. This helps us understand your plans; we’ll confirm whether we can accommodate your group.",
  },
  {
    question: "Can I choose the activities?",
    answer:
      "Yes. Request games, crafts, face painting, balloon animals or a scavenger hunt in the form. Add your theme or ideas in the notes, and we’ll confirm the plan with you.",
  },
  {
    question: "Do I need to pay when I book?",
    answer:
      "No card or payment is needed to send a request. Payment is cash or e-transfer, arranged directly with you.",
  },
  {
    question: "Is my date booked as soon as I send the form?",
    answer:
      "No. Your request starts as pending. We check the date, time and event details, then get in touch using the phone number or email you provide, usually within a day.",
  },
  {
    question: "Can I call or email instead?",
    answer: (
      <>
        Of course.{" "}
        {SITE_PHONE && (
          <>
            Call or text{" "}
            <a href={`tel:${SITE_PHONE.replace(/[^\d+]/g, "")}`} className="font-medium text-primary underline underline-offset-4">
              {SITE_PHONE}
            </a>
            , or write to{" "}
          </>
        )}
        {!SITE_PHONE && "Write to "}
        <a href={`mailto:${SITE_EMAIL}`} className="font-medium text-primary underline underline-offset-4 [overflow-wrap:anywhere]">
          {SITE_EMAIL}
        </a>{" "}
        with the date and a little about the kids. We reply {REPLY_TIME}.
      </>
    ),
  },
  {
    question: "What if my plans change?",
    answer: (
      <>
        If you booked while signed in, you can cancel eligible upcoming requests
        in{" "}
        <Link href="/account" className="font-medium text-primary underline underline-offset-4">
          My bookings
        </Link>
        . For a guest booking or other changes, keep your reference code and
        contact the team when arranging your event.
      </>
    ),
  },
];

function SectionHeading({ id, title, description, center }: {
  id: string; title: string; description?: string; center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <h2 id={id} className="text-3xl text-balance sm:text-4xl">{title}</h2>
      {description && <p className="mt-3 text-lg text-muted text-pretty">{description}</p>}
    </div>
  );
}

function Picks({ picks }: { picks: Activity[] }) {
  return (
    <ul className="space-y-1.5">
      {picks.map((activity) => (
        <li key={activity} className="flex items-center gap-2">
          <ActivityDot activity={activity} />
          {ACTIVITIES[activity]}
        </li>
      ))}
    </ul>
  );
}

export function HomeIncluded() {
  return (
    <section id="included" aria-labelledby="included-title" className="scroll-mt-24 space-y-8">
      <SectionHeading
        id="included-title"
        title="What’s included"
        description="Three kinds of get-together, the activities that suit each one, and what comes with every party."
      />
      <ul className="grid gap-x-8 gap-y-3 rounded-2xl bg-raised p-5 text-lg sm:grid-cols-2 sm:p-6">
        {everyParty.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <Icon name="check" size={22} className="mt-1 shrink-0 text-success" />
            {item}
          </li>
        ))}
      </ul>

      {/* Phones: one block per party type. */}
      <div className="space-y-4 md:hidden">
        {partyTypes.map((party) => (
          <Card key={party.type} className="p-5">
            <h3 className="text-2xl">{party.title}</h3>
            <p className="mt-2 text-lg">{party.bestFor}</p>
            <p className="mt-4 text-base font-semibold text-muted">Activities that suit it</p>
            <div className="mt-2 text-lg"><Picks picks={party.picks} /></div>
            <div className="mt-5"><BookThisButton eventType={party.type} label={party.title} /></div>
          </Card>
        ))}
      </div>

      {/* Wider screens: a side-by-side comparison. */}
      <table className="hidden w-full table-fixed border-separate border-spacing-0 overflow-hidden rounded-2xl border border-card-border bg-card text-left text-lg md:table">
        <caption className="sr-only">Compare party types</caption>
        <thead>
          <tr>
            <td className="w-44 border-b border-card-border p-5" />
            {partyTypes.map((party) => (
              <th key={party.type} scope="col" className="border-b border-l border-card-border p-5 align-bottom">
                <span className="font-display text-2xl font-medium">{party.title}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="border-b border-card-border p-5 align-top text-base font-semibold text-muted">Best for</th>
            {partyTypes.map((party) => (
              <td key={party.type} className="border-b border-l border-card-border p-5 align-top">{party.bestFor}</td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="border-b border-card-border p-5 align-top text-base font-semibold text-muted">Activities that suit it</th>
            {partyTypes.map((party) => (
              <td key={party.type} className="border-b border-l border-card-border p-5 align-top"><Picks picks={party.picks} /></td>
            ))}
          </tr>
          <tr>
            <td className="p-5" />
            {partyTypes.map((party) => (
              <td key={party.type} className="border-l border-card-border p-5">
                <BookThisButton eventType={party.type} label={party.title} />
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="text-lg text-muted">
        Something else in mind? Choose “Other” in the form and tell us about it.
      </p>
    </section>
  );
}

const steps = [
  ["Tell us your plans", "Pick a date and time, choose activities and tell us about your group."],
  ["We confirm together", "We check availability and get in touch to work through the details. Your request isn’t a confirmed booking yet."],
  ["Enjoy the get-together", "Once everything is confirmed, we bring the agreed activities. Payment is arranged directly with you."],
];

export function HowBookingWorks() {
  return (
    <section aria-labelledby="how-title">
      <SectionHeading id="how-title" title="How booking works" />
      <ol className="mt-10 grid gap-x-8 gap-y-8 md:grid-cols-3">
        {steps.map(([title, detail], index) => (
          <li key={title} className="border-t-2 border-foreground/80 pt-5">
            <span className="text-base font-semibold text-muted">Step {index + 1}</span>
            <h3 className="mt-2 text-xl">{title}</h3>
            <p className="mt-2 text-lg text-muted">{detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function HomeTeam() {
  const people = [
    { who: "nikki" as const, name: "Nikki", line: "Scavenger hunts, crafts and group games" },
    { who: "manna" as const, name: "Manna", line: "Face painting, balloons and party themes" },
  ];
  return (
    <section aria-labelledby="team-title" className="grid items-center gap-10 md:grid-cols-2">
      <SectionHeading
        id="team-title"
        title="Two friends who love a good party"
        description="We’re Nikki and Manna. Between us we’ve kept a lot of cousins, siblings and family friends busy, happy and included. We plan every event around your kids."
      />
      <div className="space-y-3">
        {people.map((person) => (
          <Card key={person.name} className="flex items-center gap-4 p-4">
            <Portrait who={person.who} className="h-14 w-14" />
            <div>
              <p className="font-display text-lg font-medium">{person.name}</p>
              <p className="text-base text-muted">{person.line}</p>
            </div>
          </Card>
        ))}
        <Link href="/about" className="inline-flex items-center gap-1 pt-1 text-base font-medium text-primary hover:text-primary-hover">
          Read our story <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}

export function HomeTestimonials({ reviews }: { reviews: Review[] }) {
  return (
    <section aria-labelledby="testimonials-title" className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SectionHeading id="testimonials-title" title="From the families" />
        <Link href="/reviews" className="text-base font-medium text-primary underline underline-offset-4 hover:text-primary-hover">
          All reviews
        </Link>
      </div>
      {reviews.length ? (
        <div className="grid gap-5 md:grid-cols-3">
          {reviews.slice(0, 3).map((review) => (
            <Card key={review._id} className="flex flex-col p-6">
              <StarRating value={review.rating} readOnly size="sm" />
              <blockquote className="mt-4 flex-1 whitespace-pre-wrap break-words leading-relaxed">
                “{review.comment}”
              </blockquote>
              <p className="mt-5 flex gap-1.5 break-words text-base font-medium text-muted">
                <span aria-hidden="true">—</span>
                <span>{review.name}</span>
              </p>
            </Card>
          ))}
        </div>
      ) : (
        <Card flat className="flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
          <span aria-hidden="true" className="flex shrink-0 -space-x-2">
            <Portrait who="nikki" className="h-16 w-16 rounded-full! border-2 border-card" />
            <Portrait who="manna" className="h-16 w-16 rounded-full! border-2 border-card" />
          </span>
          <div className="flex-1">
            <h3 className="text-2xl">No reviews yet</h3>
            <p className="mt-1 text-lg text-muted">
              This space is waiting for its first story. If we’ve run a party for you, we’d love to hear how it went.
            </p>
          </div>
          <Link href="/reviews#leave-review" className={buttonClasses({ variant: "secondary", className: "shrink-0" })}>
            Write the first review
          </Link>
        </Card>
      )}
    </section>
  );
}

export function HomeFaq() {
  return (
    <section aria-labelledby="faq-title" className="grid gap-8 md:grid-cols-[0.8fr_1.2fr]">
      <FadeIn>
        <SectionHeading
          id="faq-title"
          title="Questions families ask"
          description="Tap a question to see the answer."
        />
      </FadeIn>
      <div className="divide-y-2 divide-card-border rounded-2xl border-2 border-card-border bg-card">
        {questions.map(({ question, answer }) => (
          <details key={question} className="group">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-lg font-semibold hover:bg-raised focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary sm:px-6 [&::-webkit-details-marker]:hidden">
              {question}
              <span aria-hidden="true" className="flex h-10 shrink-0 items-center rounded-lg border-2 border-field-border px-3 text-base font-medium">
                <span className="group-open:hidden">Show</span>
                <span className="hidden group-open:inline">Hide</span>
              </span>
            </summary>
            <p className="px-5 pb-5 text-lg leading-relaxed text-muted sm:px-6">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function HomeFinalCta() {
  return (
    <section className="rounded-2xl bg-foreground px-6 py-14 text-center text-card sm:px-12">
      <h2 className="text-3xl sm:text-4xl">Ready to book a party?</h2>
      <p className="mx-auto mt-3 max-w-md text-lg text-card/85">
        It only takes a few minutes. Nothing to pay now, and nothing is booked until we confirm with you.
      </p>
      <a href="#booking" className="mt-8 inline-flex min-h-14 items-center rounded-xl bg-card px-8 text-lg font-semibold text-foreground transition-colors duration-150 hover:bg-raised">
        Book a party
      </a>
    </section>
  );
}
