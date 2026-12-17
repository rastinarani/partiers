"use client";

import { useState } from "react";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  readOnly?: boolean;
  size?: "sm" | "md";
}

export default function StarRating({
  value,
  onChange,
  readOnly,
  size = "md",
}: StarRatingProps) {
  const [hover, setHover] = useState<number | null>(null);
  const display = hover ?? value;
  const dimension = size === "sm" ? "text-lg" : "text-3xl";
  if (readOnly)
    return (
      <span
        role="img"
        aria-label={`${value} out of 5 stars`}
        className={`flex gap-0.5 ${dimension}`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            aria-hidden="true"
            style={{
              color: star <= value ? "var(--accent-foreground)" : "var(--muted)",
            }}
          >
            {star <= value ? "★" : "☆"}
          </span>
        ))}
      </span>
    );

  return (
    <div
      className={`flex flex-wrap ${dimension}`}
      role="radiogroup"
      aria-label="Rating"
      onMouseLeave={() => setHover(null)}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          tabIndex={value === star || (value === 0 && star === 1) ? 0 : -1}
          onClick={() => onChange?.(star)}
          onMouseEnter={() => setHover(star)}
          onKeyDown={(event) => {
            const next =
              event.key === "ArrowRight" || event.key === "ArrowUp"
                ? (star % 5) + 1
                : event.key === "ArrowLeft" || event.key === "ArrowDown"
                  ? ((star + 3) % 5) + 1
                  : event.key === "Home"
                    ? 1
                    : event.key === "End"
                      ? 5
                      : null;
            if (next !== null) {
              event.preventDefault();
              setHover(null);
              onChange?.(next);
              event.currentTarget.parentElement
                ?.querySelectorAll<HTMLButtonElement>('[role="radio"]')
                [next - 1]?.focus();
            }
          }}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
          className="inline-flex min-h-12 min-w-11 cursor-pointer items-center justify-center rounded-md transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-primary"
          style={{
            color: star <= display ? "var(--accent-foreground)" : "var(--muted)",
          }}
        >
          {star <= display ? "★" : "☆"}
        </button>
      ))}
    </div>
  );
}
