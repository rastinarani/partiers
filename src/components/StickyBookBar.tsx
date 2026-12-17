"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { buttonClasses } from "./ui";

const HIDDEN_ON = ["/admin", "/login", "/signup"];

export function stickyBarAllowed(pathname: string): boolean {
  return !HIDDEN_ON.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

/** Phone-only "Book a party" bar. It steps aside while the form or another booking button is on screen. */
export default function StickyBookBar() {
  const pathname = usePathname();
  const allowed = stickyBarAllowed(pathname);
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    if (!allowed) return;
    const targets = document.querySelectorAll("#booking, [data-hides-sticky-book]");
    if (!targets.length) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setCovered(visible.size > 0);
    });
    targets.forEach((target) => observer.observe(target));
    return () => {
      observer.disconnect();
      setCovered(false);
    };
  }, [allowed, pathname]);

  if (!allowed) return null;
  return (
    <>
      {/* Room under the footer so the bar never hides its last links. */}
      <div aria-hidden="true" className="h-24 sm:hidden" />
      <nav
        aria-label="Quick booking"
        data-sticky-book
        hidden={covered}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-card-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgba(31,27,22,0.08)] sm:hidden"
      >
        <a href={pathname === "/" ? "#booking" : "/#booking"} className={buttonClasses({ size: "lg", className: "w-full" })}>
          Book a party
        </a>
      </nav>
    </>
  );
}
