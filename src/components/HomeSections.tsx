import Link from "next/link";
import type { Review } from "@/lib/types";
import StarRating from "./StarRating";
import FadeIn from "./motion/FadeIn";
import { ACTIVITIES, type Activity } from "@/lib/eventOptions";
import { ActivityDot, buttonClasses, Card, Icon, type IconName } from "./ui";

const services: { icon: IconName; title: string; detail: string; activities: Activity[] }[] = [
  {
    icon: "cake",
    title: "Birthday parties",
    detail: "Make room for games, crafts and a birthday child with plenty of ideas.",
    activities: ["games", "crafts", "scavengerHunt"],
  },
  {
    icon: "blocks",
    title: "Playdates",
    detail: "Give a small get-together a plan, with activities chosen around the children’s ages and interests.",
    activities: ["crafts", "games"],
  },
  {
    icon: "house",
    title: "Family gatherings",
    detail: "Bring some kid-focused fun to a gathering with cousins, friends and family.",
    activities: ["games", "facePainting", "balloonAnimals"],
  },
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
      "No. Your request starts as pending. We check the date, time and event details, then get in touch using the phone number or email you provide.",
  },
  {
    question: "What if my plans change?",
    answer: (
      <>
        If you booked while signed in, you can cancel eligible upcoming requests
        in{" "}
        <Link href="/account" className="font-medium text-primary underline">
          My bookings
        </Link>
        . For a guest booking or other changes, keep your reference code and
        contact the team when arranging your event.
      </>
    ),
  },
];

function SectionHeading({ id, eyebrow, title, description, center }: {
  id: string; eyebrow?: string; title: string; description?: string; center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <p className="text-sm text-muted">{eyebrow}</p>}
      <h2 id={id} className="mt-2 text-3xl sm:text-4xl">{title}</h2>
      {description && <p className="mt-3 text-muted">{description}</p>}
    </div>
  );
}

export function HomeServices() {
  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-24 space-y-8">
      <SectionHeading
        id="services-title"
        eyebrow="What we do"
        title="Activities for your kind of get-together"
        description="Nikki and Manna help bring the fun. Choose what you’d like in your request; we’ll confirm the activities and details together."
      />
      <div className="grid gap-5 md:grid-cols-3">
        {services.map((service) => (
          <Card key={service.title} className="group flex flex-col p-6">
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-lg bg-raised text-foreground">
              <Icon name={service.icon} size={20} />
            </span>
            <h3 className="mt-5 text-xl">{service.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-6 text-muted">{service.detail}</p>
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {service.activities.map((activity) => (
                <li key={activity} className="flex items-center gap-2">
                  <ActivityDot activity={activity} />
                  {ACTIVITIES[activity]}
                </li>
              ))}
            </ul>
            <Link href="#booking" className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-hover">
              Plan your event <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-0.5">→</span>
            </Link>
          </Card>
        ))}
      </div>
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
      <SectionHeading id="how-title" eyebrow="How it works" title="From idea to party, in three steps" />
      <ol className="mt-10 grid gap-x-8 gap-y-8 md:grid-cols-3">
        {steps.map(([title, detail], index) => (
          <li key={title} className="border-t border-foreground/80 pt-5">
            <span aria-hidden="true" className="font-mono text-sm tabular-nums text-muted">0{index + 1}</span>
            <h3 className="mt-3 text-lg">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function HomeTeam() {
  const people = [
    { initials: "NM", name: "Nikki", tint: "bg-foreground text-card", line: "Scavenger hunts, crafts and group games" },
    { initials: "MG", name: "Manna", tint: "bg-raised text-foreground", line: "Face painting, balloons and party themes" },
  ];
  return (
    <section aria-labelledby="team-title" className="grid items-center gap-10 md:grid-cols-2">
      <SectionHeading
        id="team-title"
        eyebrow="Meet the team"
        title="Two friends who love a good party"
        description="We’re Nikki and Manna. Between us we’ve kept a lot of cousins, siblings and family friends busy, happy and included. We plan every event around your kids."
      />
      <div className="space-y-3">
        {people.map((person) => (
          <Card key={person.name} className="flex items-center gap-4 p-4">
            <span aria-hidden="true" className={`font-display flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-lg font-medium ${person.tint}`}>
              {person.initials}
            </span>
            <div>
              <p className="font-display text-lg font-medium">{person.name}</p>
              <p className="text-sm text-muted">{person.line}</p>
            </div>
          </Card>
        ))}
        <Link href="/about" className="inline-flex items-center gap-1 pt-1 text-sm font-medium text-primary hover:text-primary-hover">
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
        <SectionHeading id="testimonials-title" eyebrow="Kind words" title="From the families" />
        <Link href="/reviews" className="text-sm font-medium text-primary underline underline-offset-4 hover:text-primary-hover">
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
              <p className="mt-5 flex gap-1.5 break-words text-sm font-medium text-muted">
                <span aria-hidden="true">—</span>
                <span>{review.name}</span>
              </p>
            </Card>
          ))}
        </div>
      ) : (
        <Card flat className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted">Have we helped with your event? We’d love to hear how it went.</p>
          <Link href="/reviews" className={buttonClasses({ variant: "secondary", className: "inline-block shrink-0" })}>
            Share your experience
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
          eyebrow="Questions"
          title="A few things you might be wondering"
          description="Still curious? Email us any time; we’re happy to help you plan."
        />
      </FadeIn>
      <div className="divide-y divide-card-border rounded-2xl border border-card-border bg-card px-6">
        {questions.map(({ question, answer }) => (
          <details key={question} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary [&::-webkit-details-marker]:hidden after:flex after:h-7 after:w-7 after:shrink-0 after:items-center after:justify-center after:rounded-md after:bg-raised after:text-foreground after:transition-transform after:duration-150 after:content-['+'] group-open:after:rotate-45">
              {question}
            </summary>
            <p className="mt-3 pr-10 text-sm leading-relaxed text-muted">{answer}</p>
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
      <p className="mx-auto mt-3 max-w-md text-card/75">
        Send a request in a couple of minutes. No payment needed, and nothing is booked until we confirm with you.
      </p>
      <Link href="#booking" className="mt-8 inline-block rounded-lg bg-card px-6 py-3 text-base font-medium text-foreground transition-colors duration-150 hover:bg-raised">
        Start your request
      </Link>
    </section>
  );
}
