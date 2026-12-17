import { verifyUserSessionToken } from "@/lib/sessions";
import Link from "next/link";
import { cookies } from "next/headers";
import { USER_COOKIE_NAME } from "@/lib/auth";
import { getUserById } from "@/lib/users";
import Navigation from "./Navigation";
import TextSizeToggle from "./TextSizeToggle";
import { LogoMark } from "./ui";

export default async function NavBar() {
  const cookieStore = await cookies();
  const userId = await verifyUserSessionToken(cookieStore.get(USER_COOKIE_NAME)?.value);
  const user = userId ? await getUserById(userId) : null;

  return (
    <header className="relative z-40 border-b border-card-border bg-background sm:sticky sm:top-0">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="font-display flex min-h-11 shrink-0 items-center gap-2.5 text-xl font-medium tracking-tight"
        >
          <LogoMark />
          <span translate="no">Partiers</span>
        </Link>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2 lg:gap-3">
          <Navigation userName={user?.name} />
          <TextSizeToggle />
        </div>
      </div>
    </header>
  );
}
