import { verifyAdminSessionToken } from "@/lib/sessions";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE_NAME } from "@/lib/auth";
import { getAdminById } from "@/lib/admins";
import { getAllBookings } from "@/lib/bookings";
import { todayString } from "@/lib/bookingDates";
import { getAllReviews } from "@/lib/reviews";
import AdminBookingsList from "@/components/AdminBookingsList";
import AdminReviewsList from "@/components/AdminReviewsList";
import LogoutButton from "@/components/LogoutButton";
import { buttonClasses, Card } from "@/components/ui";
import { countdownLabel } from "@/lib/calendarLinks";
import { formatTimeRange } from "@/lib/schedule";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const adminId = await verifyAdminSessionToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value);
  const admin = adminId ? await getAdminById(adminId) : null;

  // proxy.ts already checks the cookie's signature before letting the
  // request through, but the admin account could have been removed since
  // — double check we can actually load a real admin before showing data.
  if (!admin) {
    redirect("/admin/login");
  }

  const [bookings, reviews] = await Promise.all([getAllBookings(), getAllReviews()]);
  const today = todayString();
  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const pendingReviewCount = reviews.filter((r) => r.status === "pending").length;
  const weekEnd = new Date(`${today}T00:00:00Z`);
  weekEnd.setUTCDate(weekEnd.getUTCDate() + 7);
  const weekEndString = weekEnd.toISOString().slice(0, 10);
  const upcomingConfirmed = bookings
    .filter((b) => b.status === "confirmed" && b.date >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const thisWeek = upcomingConfirmed.filter((b) => b.date < weekEndString);
  const nextUp = upcomingConfirmed[0];
  const stats = [
    { label: "Requests to review", value: pendingCount, tint: "bg-accent/15 text-accent-foreground", icon: "📥" },
    { label: "Events this week", value: thisWeek.length, tint: "bg-primary-soft text-primary", icon: "🎉" },
    { label: "Upcoming confirmed", value: upcomingConfirmed.length, tint: "bg-success-soft text-success", icon: "✅" },
    { label: "Reviews to approve", value: pendingReviewCount, tint: "bg-secondary-soft text-secondary-strong", icon: "⭐" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-1 text-sm text-muted">
            Signed in as <span className="font-medium text-foreground">{admin.name}</span> (
            {admin.email})
          </p>
          <h1 className="text-3xl font-bold">Hi {admin.name.split(" ")[0]} 👋</h1>
          <p className="mt-1 text-muted">
            {pendingCount} pending booking{pendingCount === 1 ? "" : "s"} &middot;{" "}
            {pendingReviewCount} pending review{pendingReviewCount === 1 ? "" : "s"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/admin/calendar" className={buttonClasses({ variant: "secondary", size: "sm" })}>
            Calendar &amp; blocked dates
          </Link>
          <LogoutButton />
        </div>
      </div>

      <ul className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="At a glance">
        {stats.map((stat) => (
          <li key={stat.label}>
            <Card className="flex h-full items-center gap-3 p-4">
              <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${stat.tint}`}>
                {stat.icon}
              </span>
              <div>
                <p className="font-display text-2xl font-bold leading-none">{stat.value}</p>
                <p className="mt-1 text-xs text-muted">{stat.label}</p>
              </div>
            </Card>
          </li>
        ))}
      </ul>

      {nextUp && (
        <Card flat className="mb-10 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-primary-soft to-secondary-soft p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Next confirmed event · {countdownLabel(nextUp.date, today)}</p>
            <p className="font-display mt-1 text-lg font-bold">
              {new Date(`${nextUp.date}T00:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
              {" · "}
              {formatTimeRange(nextUp.time, nextUp.durationMinutes)}
            </p>
            <p className="text-sm text-muted">
              {nextUp.parentName} · {nextUp.childName} · {nextUp.numberOfChildren} {nextUp.numberOfChildren === 1 ? "child" : "children"}
            </p>
          </div>
          <Link href={`/admin/bookings/${nextUp._id}`} className={buttonClasses({ variant: "secondary", size: "sm", className: "bg-card" })}>
            View details
          </Link>
        </Card>
      )}

      <section className="mb-12">
        <h2 className="mb-4 text-xl font-semibold">Booking requests</h2>
        <AdminBookingsList initialBookings={bookings} today={today} />
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Reviews</h2>
        <AdminReviewsList initialReviews={reviews} />
      </section>
    </div>
  );
}
