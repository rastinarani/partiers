import { verifyUserSessionToken } from "@/lib/sessions";
import Link from "next/link";
import { cookies } from "next/headers";
import { USER_COOKIE_NAME } from "@/lib/auth";
import { getUserById } from "@/lib/users";
import Navigation from "./Navigation";

export default async function NavBar() {
  const cookieStore = await cookies();
  const userId = await verifyUserSessionToken(cookieStore.get(USER_COOKIE_NAME)?.value);
  const user = userId ? await getUserById(userId) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-card-border/70 bg-card/80 backdrop-blur-md supports-[backdrop-filter]:bg-card/70">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="font-display flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight"
        >
          <span className="flex h-8 w-8 shrink-0 -rotate-6 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white shadow-sm shadow-primary/30">
            &#127882;
          </span>
          Partiers
        </Link>
        <Navigation userName={user?.name} />
      </div>
    </header>
  );
}
