import { verifyUserSessionToken } from "@/lib/sessions";
import Link from "next/link";
import { cookies } from "next/headers";
import { USER_COOKIE_NAME } from "@/lib/auth";
import { getUserById } from "@/lib/users";
import Navigation from "./Navigation";
import { LogoMark } from "./ui";

export default async function NavBar() {
  const cookieStore = await cookies();
  const userId = await verifyUserSessionToken(cookieStore.get(USER_COOKIE_NAME)?.value);
  const user = userId ? await getUserById(userId) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-card-border bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="font-display flex shrink-0 items-center gap-2.5 text-lg font-medium tracking-tight"
        >
          <LogoMark />
          Partiers
        </Link>
        <Navigation userName={user?.name} />
      </div>
    </header>
  );
}
