import Link from "next/link";
import { contactLinks, REPLY_TIME } from "@/lib/siteContact";
import { LogoMark } from "./ui";
import WrapAfterAt from "./WrapAfterAt";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-card-border text-base text-muted">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-[1.4fr_1fr_1fr] sm:px-6">
        <div>
          <p className="font-display mb-3 flex items-center gap-2.5 text-lg font-medium text-foreground">
            <LogoMark />
            <span translate="no">Partiers</span>
          </p>
          <p className="max-w-xs">Games, crafts and happy memories for your next kids’ event.</p>
          <p className="mt-3">Serving Metro Vancouver</p>
        </div>
        <div>
          <h2 className="mb-3 font-medium text-foreground">Questions before you book</h2>
          <p className="mb-1">Call or email. We reply {REPLY_TIME}.</p>
          <ul>
            {contactLinks().map((link) => (
              <li key={link.kind}>
                <a href={link.href} aria-label={link.label} className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4 hover:text-primary-hover">
                  <WrapAfterAt text={link.label} />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-col items-start gap-0.5">
          <h2 className="mb-2 font-medium text-foreground">Explore</h2>
          <Link href="/#booking" className="inline-flex min-h-11 items-center hover:text-primary hover:underline">Book a party</Link>
          <Link href="/reviews" className="inline-flex min-h-11 items-center hover:text-primary hover:underline">Family reviews</Link>
          <Link href="/about" className="inline-flex min-h-11 items-center hover:text-primary hover:underline">Meet Nikki &amp; Manna</Link>
          <Link href="/account" className="inline-flex min-h-11 items-center hover:text-primary hover:underline">My account</Link>
        </nav>
      </div>
      <div className="border-t border-card-border">
        <p className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 sm:px-6">
          <span>&copy; {new Date().getFullYear()} Partiers. Made with care in Vancouver.</span>
          <Link href="/admin/login" className="inline-flex min-h-11 items-center hover:text-foreground hover:underline">
            Admin
          </Link>
        </p>
      </div>
    </footer>
  );
}
