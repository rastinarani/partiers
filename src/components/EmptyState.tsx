import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClasses, Card } from "./ui";

export default function EmptyState({
  title,
  description,
  href,
  action,
  level = 3,
  art,
}: {
  title: string;
  description: string;
  href?: string;
  action?: string;
  /** Heading level that fits the page outline. */
  level?: 2 | 3;
  art?: ReactNode;
}) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <Card flat className="p-6 text-center sm:p-8">
      {art}
      <Heading className="text-2xl font-medium">{title}</Heading>
      <p className="mx-auto mt-2 max-w-md text-lg text-muted">{description}</p>
      {href && action && (
        <Link href={href} className={buttonClasses({ variant: "secondary", className: "mt-5" })}>
          {action}
        </Link>
      )}
    </Card>
  );
}
