"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import LoginLink from "./LoginLink";
import { useReducedMotionSetting } from "./motion/MotionProvider";
import { Button, buttonClasses, Icon } from "./ui";

const links = [
  { href: "/", label: "Home" },
  { href: "/reviews", label: "Reviews" },
  { href: "/about", label: "About" },
];

export default function Navigation({ userName }: { userName?: string }) {
  const pathname = usePathname();
  const reduced = useReducedMotionSetting();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => dialog.current?.close();

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onResize = () => { if (desktop.matches) dialog.current?.close(); };
    desktop.addEventListener("change", onResize);
    return () => desktop.removeEventListener("change", onResize);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  function navigationLinks(mobile = false) {
    const linkClass = mobile
      ? "flex min-h-12 items-center rounded-lg px-4 py-3 text-lg hover:bg-raised hover:text-foreground aria-[current=page]:bg-raised aria-[current=page]:text-foreground"
      : "inline-flex min-h-11 items-center rounded-lg px-3 transition-colors duration-150 hover:bg-raised hover:text-foreground aria-[current=page]:bg-raised aria-[current=page]:text-foreground aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8";
    const accountClass = mobile
      ? "flex min-h-12 items-center rounded-lg px-4 py-3 text-lg text-foreground break-words hover:bg-raised"
      : "inline-flex min-h-11 max-w-40 items-center truncate rounded-lg px-3 text-foreground transition-colors duration-150 hover:bg-raised";
    return <>
      {links.map(({ href, label }) => (
        <Link key={href} href={href} className={linkClass} onClick={close}
          aria-current={pathname === href ? "page" : undefined}>
          {label}
        </Link>
      ))}
      {userName ? (
        <Link href="/account" onClick={close} className={accountClass}
          aria-label={`My account: ${userName}`}
          aria-current={pathname === "/account" ? "page" : undefined}>
          Hi, {userName.split(" ")[0]}
        </Link>
      ) : <LoginLink className={accountClass} onClick={close} />}
      <Link href="/#booking" onClick={close}
        className={buttonClasses({ size: mobile ? "lg" : "sm", className: mobile ? "mt-3 w-full" : "ml-1" })}>
        Book a party
      </Link>
    </>;
  }

  return <>
    <nav aria-label="Main navigation" className="hidden min-w-0 items-center gap-1 text-base font-medium text-muted lg:flex">
      {navigationLinks()}
    </nav>
    <Link href="/#booking" className={buttonClasses({ size: "sm", className: "max-sm:hidden lg:hidden" })}>
      Book a party
    </Link>
    <Button variant="secondary" size="sm" className="gap-2 lg:hidden"
      aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open} aria-controls="mobile-menu"
      onClick={() => { dialog.current?.showModal(); setOpen(true); }}>
      <Icon name="menu" size={20} />
      Menu
    </Button>
    <dialog ref={dialog} id="mobile-menu" aria-labelledby="mobile-menu-title"
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-foreground backdrop:bg-foreground/35"
      onClose={() => setOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const items = event.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)");
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first?.focus();
        }
      }}>
      {open && <motion.div
        data-motion="drawer"
        initial={reduced ? false : { x: "100%" }} animate={{ x: 0 }}
        transition={{ type: "tween", duration: reduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="ml-auto flex h-full w-[min(22rem,90%)] flex-col overflow-y-auto overscroll-contain bg-card p-5 shadow-[0_8px_24px_rgba(31,27,22,0.12)]">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h2 id="mobile-menu-title" className="text-2xl">Menu</h2>
          <Button variant="secondary" size="sm" onClick={close} autoFocus aria-label="Close menu" className="gap-2"><Icon name="close" size={18} />Close</Button>
        </div>
        <nav aria-label="Mobile navigation" className="flex flex-col gap-2 font-medium text-muted">
          {navigationLinks(true)}
        </nav>
        <p className="mt-auto pt-8 text-base text-muted">Kids’ party fun across Metro Vancouver.</p>
      </motion.div>}
    </dialog>
  </>;
}
