"use client";

import { useSyncExternalStore } from "react";

const KEY = "partiers-text-size";
const EVENT = "partiers:text-size";

/** Runs in <head> before the page paints, so a saved "Larger text" choice never flickers. */
export const TEXT_SIZE_SCRIPT = `try{if(localStorage.getItem("${KEY}")==="large")document.documentElement.dataset.textSize="large"}catch(e){}`;

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}
const isLarge = () => document.documentElement.dataset.textSize === "large";

export default function TextSizeToggle({ className = "" }: { className?: string }) {
  const large = useSyncExternalStore(subscribe, isLarge, () => false);

  function toggle() {
    const root = document.documentElement;
    try {
      if (large) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, "large");
    } catch {
      /* Still change the size for this visit. */
    }
    if (large) delete root.dataset.textSize;
    else root.dataset.textSize = "large";
    window.dispatchEvent(new Event(EVENT));
  }

  return (
    <button
      type="button"
      aria-pressed={large}
      onClick={toggle}
      className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border-2 px-3 text-base font-medium transition-colors duration-150 ${large ? "border-foreground bg-foreground text-card" : "border-field-border bg-card text-foreground hover:border-foreground"} ${className}`}
    >
      <span aria-hidden="true" className="font-display hidden text-lg leading-none sm:inline">A<span className="text-xl">A</span></span>
      Larger text
    </button>
  );
}
