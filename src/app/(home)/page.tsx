import { verifyUserSessionToken } from "@/lib/sessions";
import Link from "next/link";
import { cookies } from "next/headers";
import FadeIn from "@/components/motion/FadeIn";
import {
  HomeServices,
  HowBookingWorks,
  HomeTeam,
  HomeTestimonials,
  HomeFaq,
  HomeFinalCta,
} from "@/components/HomeSections";
import HomeHero from "@/components/HomeHero";
import { getApprovedReviews } from "@/lib/reviews";
import BookingForm from "@/components/BookingForm";
import { USER_COOKIE_NAME } from "@/lib/auth";
import { todayString } from "@/lib/bookingDates";
import { getBlockedDates } from "@/lib/blockedDates";
import { getUserById } from "@/lib/users";

export default async function Home() {
  const cookieStore = await cookies();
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
      <div className="mx-auto max-w-6xl space-y-24 px-6 pb-8">
        <HomeServices />
        <HowBookingWorks />
        <section
          id="booking"
          aria-labelledby="booking-title"
          className="mx-auto max-w-4xl scroll-mt-24 space-y-6"
        >
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">Book</p>
            <h2 id="booking-title" className="mt-2 text-3xl font-bold sm:text-4xl">
              Let’s plan your event
            </h2>
            <p className="mt-3 text-muted">
              Send a request in five short steps. No payment is needed now.
            </p>
          </div>
          {!user && (
            <FadeIn>
              <p className="rounded-2xl border border-secondary/30 bg-secondary-soft/70 px-5 py-3 text-center text-sm">
                <Link href="/login?next=/" className="font-semibold text-primary hover:underline">
                  Log in
                </Link>{" "}
                or{" "}
                <Link href="/signup?next=/" className="font-semibold text-primary hover:underline">
                  create an account
                </Link>{" "}
                to keep track of your bookings. You can also book as a guest.
              </p>
            </FadeIn>
          )}

          <BookingForm
            defaultParentName={user?.name ?? ""}
            defaultContact={user?.email ?? ""}
            loggedIn={Boolean(user)}
            blockedDates={blocked.map((b) => b.date)}
          />
        </section>
        <HomeTeam />
        <HomeTestimonials reviews={reviews} />
        <HomeFaq />
        <HomeFinalCta />
      </div>
    </>
  );
}
