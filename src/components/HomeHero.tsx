import FadeIn from "./motion/FadeIn";
import { ActivityDot, buttonClasses, Icon, Portrait } from "./ui";

const promises = ["No payment to send a request", "For ages 3 to 12", "Anywhere in Metro Vancouver"];

const planned = [
  { activity: "games", label: "Games" },
  { activity: "crafts", label: "Crafts" },
  { activity: "facePainting", label: "Face painting" },
] as const;

export default function HomeHero() {
  return (
    <section aria-labelledby="hero-title">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:pt-20">
        <FadeIn>
          <h1 id="hero-title" className="text-[2.25rem] leading-[1.08] text-balance sm:text-5xl lg:text-[3.4rem] lg:tracking-[-0.03em]">
            Nikki and Manna run the games, crafts and face painting at your kid’s party
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted text-pretty">
            Birthdays, playdates and family get-togethers across Metro Vancouver.
            Pick a date, tell us about the kids, and we’ll take it from there.
          </p>
          <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <a href="#booking" data-hides-sticky-book className={buttonClasses({ size: "lg", className: "w-full gap-2 sm:w-auto" })}>Book a party</a>
            <a href="#included" className="inline-flex min-h-11 items-center gap-1 px-1 text-lg font-medium text-foreground underline decoration-2 underline-offset-4 hover:text-primary">
              See what’s included
            </a>
          </div>
          <ul className="mt-8 flex flex-col gap-2 text-base text-muted sm:flex-row sm:flex-wrap sm:gap-x-6">
            {promises.map((promise) => (
              <li key={promise} className="flex items-center gap-2">
                <Icon name="check" size={18} className="shrink-0 text-success" />
                {promise}
              </li>
            ))}
          </ul>
        </FadeIn>

        <figure className="mx-auto hidden w-full max-w-md lg:block lg:max-w-none">
          <div aria-hidden="true" className="overflow-hidden rounded-2xl border border-card-border bg-card shadow-[0_8px_24px_rgba(31,27,22,0.06)]">
            <div className="flex h-1.5">
              <span className="flex-1 bg-marker-games" />
              <span className="flex-1 bg-marker-crafts" />
              <span className="flex-1 bg-marker-face" />
              <span className="flex-1 bg-marker-balloons" />
              <span className="flex-1 bg-marker-hunt" />
            </div>
            <div className="p-8">
              <div className="flex items-center justify-between gap-3 text-base text-muted">
                <span>Saturday, 2:00–4:00 PM</span>
                <span className="rounded-full border border-field-border px-3 py-0.5 text-sm font-medium text-foreground">
                  Example party
                </span>
              </div>
              <p className="font-display mt-6 text-4xl font-medium leading-tight tracking-tight">
                A 7th birthday
              </p>
              <p className="mt-2 text-base text-muted">Birthday party · 12 children</p>
              <ul className="mt-8 divide-y divide-card-border border-y border-card-border">
                {planned.map(({ activity, label }) => (
                  <li key={activity} className="flex h-12 items-center gap-3 text-base">
                    <ActivityDot activity={activity} className="h-2.5 w-2.5" />
                    {label}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex items-center gap-3 text-base text-muted">
                <span className="flex -space-x-1">
                  <Portrait who="nikki" className="h-10 w-10 rounded-full! border-2 border-card" />
                  <Portrait who="manna" className="h-10 w-10 rounded-full! border-2 border-card" />
                </span>
                Run by Nikki and Manna
              </div>
            </div>
          </div>
          <figcaption className="mt-3 text-center text-base text-muted">
            An example of what a party plan can look like
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
