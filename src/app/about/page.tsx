import Link from "next/link";
import { publicMetadata } from "@/lib/seo";
// Photos aren't in yet — swap each initials badge below for a real photo
// using next/image once you have them, e.g.:
//   import Image from "next/image";
//   <Image src="/photos/nikki.jpg" alt="Nikki Mazloomi" width={160} height={160} className="rounded-3xl object-cover" />
// and drop the image file in the `public/photos/` folder.

import FadeIn from "@/components/motion/FadeIn";
import HoverLift from "@/components/motion/HoverLift";
import { buttonClasses, Card } from "@/components/ui";

const team = [
  {
    name: "Nikki Mazloomi",
    initials: "NM",
    tint: "from-primary to-secondary",
    role: "Games & adventures",
    bio: "Hi, I'm Nikki! I've spent years entertaining cousins and family friends' kids, and I've picked up a few tricks for keeping even the trickiest crowd having fun — from surprise scavenger hunts to games that somehow never get old. I'm all about high energy, easy laughs, and making sure every kid feels included.",
    ages: "Ages 3–10",
    favorites: ["Scavenger hunts", "Arts & crafts", "Group games"],
  },
  {
    name: "Manna Ghahremani",
    initials: "MG",
    tint: "from-secondary-strong to-accent",
    role: "Creative & party themes",
    bio: "Hey, I'm Manna! Give me a group of kids and I'll have a game running in five minutes flat. I love face painting, balloon animals, and coming up with new party themes — my goal is always to leave a party more fun than I found it.",
    ages: "Ages 5–12",
    favorites: ["Face painting", "Balloon animals", "Party games"],
  },
];

const promises = [
  { icon: "🤝", title: "Every kid included", text: "We keep an eye out for the shy ones and make sure everyone gets a turn." },
  { icon: "🎒", title: "We bring the fun", text: "Games and activities come with us, or we can use what you already have at home." },
  { icon: "🗓️", title: "Flexible timing", text: "Weekends and some weeknights. Just ask and we’ll find something that works." },
  { icon: "💸", title: "Simple payment", text: "Cash or e-transfer, arranged directly with you. Nothing to pay when you request." },
];

export const metadata = publicMetadata(
  "Meet Nikki and Manna",
  "Meet the friends behind Partiers and discover their favorite games, crafts and party activities.",
  "/about",
);

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-14">
      <FadeIn className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">About us</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">Two friends, a lot of fun</h1>
        <p className="mt-4 text-lg text-muted">
          We&rsquo;re two friends who love turning parties and get-togethers
          into something kids actually remember &mdash; here&rsquo;s a bit about
          who we are.
        </p>
      </FadeIn>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {team.map((person) => (
          <HoverLift key={person.name}>
            <Card className="h-full overflow-hidden">
              <div className={`relative h-28 bg-gradient-to-br ${person.tint}`}>
                <div aria-hidden="true" className="bg-dots absolute inset-0 opacity-40" />
              </div>
              <div className="px-6 pb-6">
                {/* Photo placeholder — replace with a real photo, see comment above */}
                <div className={`font-display relative -mt-12 flex h-24 w-24 items-center justify-center rounded-3xl border-4 border-card bg-gradient-to-br text-3xl font-bold text-white shadow-lg ${person.tint}`}>
                  {person.initials}
                </div>
                <h2 className="mt-4 text-2xl font-bold">{person.name}</h2>
                <p className="text-sm font-semibold text-primary">{person.role} · {person.ages}</p>
                <p className="mt-3 leading-relaxed text-muted">{person.bio}</p>
                <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${person.name.split(" ")[0]}'s favorite activities`}>
                  {person.favorites.map((favorite) => (
                    <li key={favorite} className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                      {favorite}
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </HoverLift>
        ))}
      </div>

      <section aria-labelledby="promises-title" className="mt-20">
        <h2 id="promises-title" className="text-center text-3xl font-bold">What you can count on</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map((promise) => (
            <Card key={promise.title} flat className="p-5">
              <span aria-hidden="true" className="text-2xl">{promise.icon}</span>
              <h3 className="mt-3 font-bold">{promise.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{promise.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <div className="mt-16 flex flex-col items-center gap-4 rounded-[2rem] bg-primary-soft px-6 py-10 text-center">
        <h2 className="text-2xl font-bold">Want us at your next get-together?</h2>
        <Link href="/#booking" className={buttonClasses({ size: "lg", className: "rounded-full! px-7!" })}>
          Plan your party
        </Link>
      </div>
    </div>
  );
}
