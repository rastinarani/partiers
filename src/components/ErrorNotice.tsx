"use client";

/* eslint-disable @next/next/no-html-link-for-pages -- A full reload also recovers when the router or root layout failed. */

import { useTransition } from "react";
import { SITE_EMAIL } from "@/lib/siteContact";
import { Button, buttonClasses, Card, Icon } from "./ui";

export default function ErrorNotice({ retry }: { retry: () => void }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <Card className="p-8 text-center">
        <Icon name="alert" size={48} className="mx-auto mb-5 text-foreground" />
        <h1 className="text-2xl font-medium">We couldn’t load this page</h1>
        <p className="mt-3 text-lg text-muted">
          Something interrupted the page. Please try again in a moment. If you
          were filling in a booking, what you entered is still kept in this browser tab.
        </p>
        <p className="mt-3 text-lg text-muted">
          Still stuck? Email{" "}
          <a href={`mailto:${SITE_EMAIL}`} className="font-medium text-primary underline underline-offset-4 [overflow-wrap:anywhere]">{SITE_EMAIL}</a>.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            disabled={pending}
            onClick={() => startTransition(() => retry())}
          >
            {pending ? "Trying again…" : "Try again"}
          </Button>
          <a href="/" className={buttonClasses({ variant: "secondary" })}>
            Back to home
          </a>
        </div>
        <p role="status" className="mt-3 text-base text-muted">
          {pending ? "Reloading the page…" : ""}
        </p>
      </Card>
    </div>
  );
}
