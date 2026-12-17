import type { BookingStatus, ReviewStatus } from "@/lib/types";

const STATUS_STYLES: Record<BookingStatus | ReviewStatus, string> = {
  pending: "bg-accent/15 text-accent-foreground",
  confirmed: "bg-success-soft text-success",
  approved: "bg-success-soft text-success",
  declined: "bg-danger-soft text-danger",
  rejected: "bg-danger-soft text-danger",
  cancelled: "bg-raised text-muted",
};

export function StatusBadge({ status }: { status: BookingStatus | ReviewStatus }) {
  return (
    <span className={`rounded-md px-2 py-1 text-sm font-medium capitalize ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}
