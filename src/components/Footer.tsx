import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-card-border bg-card text-sm text-muted">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-[1.4fr_1fr_1fr] sm:px-6">
        <div>
          <p className="font-display mb-3 flex items-center gap-2 text-lg font-bold text-foreground">
            <span aria-hidden="true" className="flex h-7 w-7 -rotate-6 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary text-white">
              &#127882;
            </span>
            Partiers
          </p>
          <p className="max-w-xs">Games, crafts and happy memories for your next kids’ event.</p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
            <span aria-hidden="true">&#128205;</span> Serving Metro Vancouver
          </p>
        </div>
        <div>
          <h2 className="mb-3 font-semibold text-foreground">Let’s plan something fun</h2>
          <p className="mb-1">Questions before you book? Send us a note.</p>
          <a href="mailto:nikkitheawsome@gmail.com" className="inline-block py-1 font-medium text-primary underline underline-offset-4 break-all hover:text-primary-hover">
            nikkitheawsome@gmail.com
          </a>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-col items-start gap-0.5">
          <h2 className="mb-2 font-semibold text-foreground">Explore</h2>
          <Link href="/#booking" className="py-1.5 hover:text-primary">Book a party</Link>
          <Link href="/reviews" className="py-1.5 hover:text-primary">Family reviews</Link>
          <Link href="/about" className="py-1.5 hover:text-primary">Meet Nikki &amp; Manna</Link>
          <Link href="/account" className="py-1.5 hover:text-primary">My account</Link>
        </nav>
      </div>
      <div className="border-t border-card-border">
        <p className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 sm:px-6">
          <span>&copy; {new Date().getFullYear()} Partiers. Made with care in Vancouver.</span>
          <Link href="/admin/login" className="hover:text-foreground">
            Admin
          </Link>
        </p>
      </div>
    </footer>
  );
}
