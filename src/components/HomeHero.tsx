import Link from "next/link";
import FadeIn from "./motion/FadeIn";
import { buttonClasses } from "./ui";

const promises = ["No payment to request", "Ages 3–12", "Metro Vancouver"];

const tiles = [
  { emoji: "🎨", label: "Crafts", className: "left-[4%] top-[10%] bg-secondary-soft [--tilt:-8deg]" },
  { emoji: "🎈", label: "Balloons", className: "right-[6%] top-[4%] bg-primary-soft [--tilt:7deg] [animation-delay:-2s]" },
  { emoji: "🧭", label: "Scavenger hunt", className: "left-[8%] bottom-[8%] bg-accent/15 [--tilt:5deg] [animation-delay:-4s]" },
  { emoji: "🎭", label: "Face painting", className: "right-[3%] bottom-[14%] bg-success-soft [--tilt:-6deg] [animation-delay:-1s]" },
];

export default function HomeHero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="bg-dots absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_1fr]">
        <FadeIn>
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card px-3 py-1 text-sm font-semibold text-primary shadow-sm">
            <span aria-hidden="true">🎉</span> Games · crafts · pure chaos (the good kind)
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Kids’ parties that feel{" "}
            <span className="bg-gradient-to-r from-primary via-secondary-strong to-accent-foreground bg-clip-text text-transparent">
              effortless
            </span>{" "}
            for you.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            Nikki and Manna bring the games, crafts and energy to birthdays,
            playdates and family get-togethers. Pick a date, tell us about the
            kids, and we’ll take it from there.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#booking" className={buttonClasses({ size: "lg", className: "rounded-full! px-6! text-base!" })}>
              Plan your party
            </Link>
            <Link
              href="#services"
              className={buttonClasses({ variant: "secondary", size: "lg", className: "rounded-full! bg-card px-6! text-base!" })}
            >
              See what we do
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
            {promises.map((promise) => (
              <li key={promise} className="flex items-center gap-1.5">
                <span aria-hidden="true" className="flex h-5 w-5 items-center justify-center rounded-full bg-success-soft text-xs font-bold text-success">
                  ✓
                </span>
                {promise}
              </li>
            ))}
          </ul>
        </FadeIn>

        <div aria-hidden="true" className="relative mx-auto aspect-[1/1] w-full max-w-lg sm:aspect-[5/4]">
          <div className="absolute inset-[8%] rounded-[2.5rem] bg-gradient-to-br from-primary via-secondary to-accent opacity-90 shadow-2xl shadow-primary/25" />
          <div className="absolute inset-[8%] rounded-[2.5rem] bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.45),transparent_55%)]" />

          {tiles.map((tile) => (
            <div
              key={tile.label}
              className={`float-gentle absolute z-10 flex items-center gap-2 rounded-2xl border border-white/70 px-2.5 py-2 text-sm font-semibold text-foreground shadow-lg sm:px-3 ${tile.className}`}
            >
              <span className="text-xl">{tile.emoji}</span>
              <span className="hidden sm:inline">{tile.label}</span>
            </div>
          ))}

          <div className="absolute left-1/2 top-1/2 w-[76%] -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-card p-4 shadow-2xl sm:w-[68%] sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Your request</p>
              <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">
                Confirmed
              </span>
            </div>
            <p className="font-display mt-3 text-lg font-bold sm:text-xl">Maya’s 7th birthday</p>
            <p className="mt-1 text-sm text-muted">Saturday · 2:00–4:00 PM</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {["Games", "Crafts", "Face painting"].map((activity) => (
                <span key={activity} className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">
                  {activity}
                </span>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 border-t border-card-border pt-3 text-sm">
              <span className="flex -space-x-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-primary text-[10px] font-bold text-white">NM</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-secondary-strong text-[10px] font-bold text-white">MG</span>
              </span>
              <span className="text-muted">Nikki &amp; Manna are on it</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
