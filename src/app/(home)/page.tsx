import { verifyUserSessionToken } from "@/lib/sessions";
import Link from "next/link";
import { cookies } from "next/headers";
import {
  HomeIncluded,
  HowBookingWorks,
  HomeTeam,
  HomeTestimonials,
  HomeFaq,
  HomeFinalCta,
} from "@/components/HomeSections";
import HomeHero from "@/components/HomeHero";
import { getApprovedReviews } from "@/lib/reviews";
import BookingForm from "@/components/BookingForm";
import ContactInstead from "@/components/ContactInstead";
import { isEventType } from "@/lib/eventOptions";
import { USER_COOKIE_NAME } from "@/lib/auth";
import { todayString } from "@/lib/bookingDates";
import { getBlockedDates } from "@/lib/blockedDates";
import { getUserById } from "@/lib/users";

export default async function Home({ searchParams }: PageProps<"/">) {
  const [cookieStore, { event }] = await Promise.all([cookies(), searchParams]);
  const userId = await verifyUserSessionToken(
    cookieStore.get(USER_COOKIE_NAME)?.value,
  );
  const [user, blocked, reviews] = await Promise.all([
    userId ? getUserById(userId) : null,
    getBlockedDates(todayString()),
    getApprovedReviews(),
  ]);

  return (
    <>
      <HomeHero />
      <div className="mx-auto max-w-6xl space-y-20 px-3 pb-8 sm:space-y-24 sm:px-6">
        <section
          id="booking"
          aria-labelledby="booking-title"
          className="mx-auto max-w-4xl scroll-mt-24 space-y-6"
        >
          <div className="text-center">
            <h2 id="booking-title" className="text-3xl sm:text-4xl">
              Book a party
            </h2>
            <p className="mt-3 text-lg text-muted">
              Five short steps. Nothing to pay now, and nothing is booked until we call or email you to confirm, usually within a day.
            </p>
          </div>
          {!user && (
            <p className="rounded-xl border border-card-border bg-raised px-5 py-3 text-center text-base">
              Booking as a guest is fine.{" "}
              <Link href="/login?next=/%23booking" className="font-medium text-primary underline underline-offset-4">
                Log in
              </Link>{" "}
              or{" "}
              <Link href="/signup?next=/%23booking" className="font-medium text-primary underline underline-offset-4">
                create an account
              </Link>{" "}
              if you’d like to see your bookings later.
            </p>
          )}

          <BookingForm
            defaultParentName={user?.name ?? ""}
            defaultContact={user?.email ?? ""}
            loggedIn={Boolean(user)}
            blockedDates={blocked.map((b) => b.date)}
            initialEventType={isEventType(event) ? event : undefined}
          />
          <ContactInstead />
        </section>
        <HomeIncluded />
        <HowBookingWorks />
        <HomeTeam />
        <HomeTestimonials reviews={reviews} />
        <HomeFaq />
        <HomeFinalCta />
      </div>
    </>
  );
}
