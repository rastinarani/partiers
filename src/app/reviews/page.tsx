import { publicMetadata } from "@/lib/seo";
import { SERVICE_TIME_ZONE } from "@/lib/bookingDates";
import { getApprovedReviews } from "@/lib/reviews";
import FadeIn from "@/components/motion/FadeIn";
import StaggerChildren from "@/components/motion/StaggerChildren";
import ReviewForm from "@/components/ReviewForm";
import StarRating from "@/components/StarRating";
import EmptyState from "@/components/EmptyState";
import Link from "next/link";
import { buttonClasses, Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata = publicMetadata(
  "Family reviews",
  "Read approved reviews from families and share your experience with Partiers.",
  "/reviews",
);

function formatMonth(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: SERVICE_TIME_ZONE });
}

export default async function ReviewsPage() {
  const reviews = await getApprovedReviews();
  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <FadeIn className="max-w-2xl">
        <h1 className="text-4xl sm:text-5xl">
          What families are saying
        </h1>
        <p className="mt-3 text-lg text-muted">
          Reviews from families we&rsquo;ve run parties for. We read every one before it goes up.
        </p>
        <Link href="/#booking" data-hides-sticky-book className={buttonClasses({ size: "lg", className: "mt-6" })}>
          Book a party
        </Link>
      </FadeIn>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          {reviews.length > 0 && (
            <Card flat className="flex flex-wrap items-center gap-5 bg-raised p-6">
              <p className="font-display text-5xl font-medium tabular-nums">{average.toFixed(1)}</p>
              <div>
                <StarRating value={Math.round(average)} readOnly />
                <p className="mt-1 text-base text-muted">
                  Average from {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
                </p>
              </div>
            </Card>
          )}

          {reviews.length === 0 && (
            <EmptyState
              level={2}
              title="No reviews yet"
              description="This page is waiting for its first story. If we’ve run a party for you, please tell other families how it went. Nikki and Manna read each review before it appears here."
              href="#leave-review"
              action="Write the first review"
            />
          )}

          <StaggerChildren className="space-y-4">
            {reviews.map((review) => (
              <Card key={review._id} className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="font-display flex h-10 w-10 items-center justify-center rounded-full bg-raised font-medium text-foreground">
                      {review.name.trim().charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <h2 className="font-sans text-lg font-semibold tracking-normal">{review.name}</h2>
                      <p className="text-base text-muted">{formatMonth(review.createdAt)}</p>
                    </div>
                  </div>
                  <StarRating value={review.rating} readOnly size="sm" />
                </div>
                <p className="mt-4 whitespace-pre-wrap break-words text-lg leading-relaxed">{review.comment}</p>
              </Card>
            ))}
          </StaggerChildren>
        </div>

        <div className="lg:sticky lg:top-24">
          <ReviewForm />
        </div>
      </div>
    </div>
  );
}
