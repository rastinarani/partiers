import { verifyUserSessionToken } from "@/lib/sessions";
import { privateMetadata } from "@/lib/seo";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { USER_COOKIE_NAME } from "@/lib/auth";
import { getBookingsForUser } from "@/lib/bookings";
import { splitUpcomingAndPast, todayString } from "@/lib/bookingDates";
import { getUserById } from "@/lib/users";
import ChangePasswordForm from "@/components/ChangePasswordForm";
import LogoutButton from "@/components/LogoutButton";
import MyBookings from "@/components/MyBookings";
import NextEventCard from "@/components/NextEventCard";
import ProfileForm from "@/components/ProfileForm";
import Link from "next/link";
import { buttonClasses, Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata = privateMetadata(
  "My bookings",
  "Manage your Partiers bookings and account settings.",
);

export default async function AccountPage() {
  const cookieStore = await cookies();
  const userId = await verifyUserSessionToken(
    cookieStore.get(USER_COOKIE_NAME)?.value,
  );
  const user = userId ? await getUserById(userId) : null;

  if (!user) {
    redirect("/login?next=/account");
  }

  // Query by the id from the verified session, never by anything the browser sends.
  const bookings = await getBookingsForUser(user.id);
  const today = todayString();
  const { upcoming, past } = splitUpcomingAndPast(bookings, today);
  const active = upcoming.filter((b) => b.status === "confirmed" || b.status === "pending");
  const nextEvent = active.find((b) => b.status === "confirmed") ?? active[0];

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-6 py-12">
      <Card className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex items-center gap-4">
          <div className="font-display flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-xl font-bold text-white">
            {user.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold">
              Hi, {user.name}! &#127881;
            </h1>
            <p className="mt-1 text-sm text-muted">{user.email}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/#booking" className={buttonClasses({ size: "sm" })}>
            New booking
          </Link>
          <LogoutButton endpoint="/api/auth/logout" redirectTo="/login" />
        </div>
      </Card>

      {nextEvent && <NextEventCard booking={nextEvent} today={today} />}

      <section aria-labelledby="my-bookings-title">
        <h2 id="my-bookings-title" className="mb-4 text-2xl font-bold">
          My bookings
        </h2>
        <MyBookings upcoming={upcoming} past={past} />
      </section>

      <section aria-labelledby="settings-title">
        <h2 id="settings-title" className="mb-4 text-2xl font-bold">
          Account settings
        </h2>
        <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <ProfileForm initialName={user.name} initialPhone={user.phone} />
        <ChangePasswordForm />
        </div>
      </section>
    </div>
  );
}
