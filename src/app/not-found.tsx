import Link from "next/link";
import { buttonClasses, Card } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <Card className="p-8 text-center">
        <p className="text-base text-muted">
          404 · Page not found
        </p>
        <h1 className="mt-3 text-3xl font-medium">We couldn’t find that page</h1>
        <p className="mt-3 text-muted">
          The link may be out of date, or the page may have moved. Let’s get you
          back to the party planning.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/#booking" className={buttonClasses()}>
            Book a party
          </Link>
          <Link href="/" className={buttonClasses({ variant: "secondary" })}>
            Back to home
          </Link>
        </div>
      </Card>
    </div>
  );
}
