import Link from "next/link";
import FadeIn from "./motion/FadeIn";
import { ActivityDot, buttonClasses } from "./ui";

const promises = ["No payment to request", "Ages 3–12", "Metro Vancouver"];

const planned = [
  { activity: "games", label: "Games" },
  { activity: "crafts", label: "Crafts" },
  { activity: "facePainting", label: "Face painting" },
] as const;

export default function HomeHero() {
  return (
    <section>
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-12 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-24">
        <FadeIn>
          <h1 className="text-[2.5rem] leading-[1.06] sm:text-5xl sm:leading-[1.06] lg:text-[3.5rem] lg:tracking-[-0.03em]">
            Nikki and Manna run the games, crafts and face painting at your kid’s party
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-7 text-muted">
            Birthdays, playdates and family get-togethers across Metro Vancouver.
            Pick a date, tell us about the kids, and we’ll take it from there.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="#booking" className={buttonClasses({ size: "lg" })}>
              Request a date
            </Link>
            <Link href="#services" className={buttonClasses({ variant: "secondary", size: "lg" })}>
              See what we do
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {promises.map((promise) => (
              <li key={promise}>{promise}</li>
            ))}
          </ul>
        </FadeIn>

        <div aria-hidden="true" className="mx-auto w-full max-w-md lg:max-w-none">
          <div className="overflow-hidden rounded-2xl border border-card-border bg-card shadow-[0_8px_24px_rgba(31,27,22,0.06)]">
            <div className="flex h-1.5">
              <span className="flex-1 bg-marker-games" />
              <span className="flex-1 bg-marker-crafts" />
              <span className="flex-1 bg-marker-face" />
              <span className="flex-1 bg-marker-balloons" />
              <span className="flex-1 bg-marker-hunt" />
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between text-sm text-muted">
                <span className="font-mono text-xs">Saturday, 2:00–4:00 PM</span>
                <span className="flex items-center gap-2 text-success">
                  <span className="h-2 w-2 rounded-full bg-success" />
                  Confirmed
                </span>
              </div>
              <p className="font-display mt-6 text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
                Maya’s 7th birthday
              </p>
              <p className="mt-2 text-sm text-muted">Birthday party · 12 children</p>
              <ul className="mt-8 divide-y divide-card-border border-y border-card-border">
                {planned.map(({ activity, label }) => (
                  <li key={activity} className="flex h-12 items-center gap-3 text-[15px]">
                    <ActivityDot activity={activity} className="h-2.5 w-2.5" />
                    {label}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex items-center gap-3 text-sm text-muted">
                <span className="flex -space-x-1">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-foreground text-[11px] font-medium text-card">NM</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-raised text-[11px] font-medium text-foreground">MG</span>
                </span>
                Nikki and Manna are on it
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
