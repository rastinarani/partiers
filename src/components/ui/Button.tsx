import type { ComponentProps } from "react";
import { cn } from "./cn";

const VARIANTS = {
  primary:
    "bg-primary font-medium text-white hover:bg-primary-hover disabled:opacity-60",
  secondary:
    "border-2 border-field-border bg-card font-medium text-foreground hover:border-foreground hover:bg-raised",
  /** Filled but quiet: for form submits that aren't booking, so booking stays the one bright button. */
  ink:
    "bg-foreground font-medium text-card hover:bg-foreground/85 disabled:opacity-60",
  success:
    "bg-success font-medium text-white hover:brightness-95 disabled:opacity-40",
  danger:
    "bg-danger font-medium text-white hover:brightness-95 disabled:opacity-40",
};

const SIZES = {
  xs: "inline-flex min-h-11 items-center justify-center rounded-lg px-3 py-1.5 text-sm",
  sm: "inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2 text-base",
  md: "inline-flex min-h-12 items-center justify-center rounded-xl px-5 py-2.5 text-base",
  lg: "inline-flex min-h-14 items-center justify-center rounded-xl px-7 py-3 text-lg",
};

export type ButtonVariant = keyof typeof VARIANTS;
export type ButtonSize = keyof typeof SIZES;

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/** For links that should look like buttons, e.g. `<Link className={buttonClasses({ variant: "secondary" })}>`. */
export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: ButtonStyleOptions = {}) {
  return cn(
    SIZES[size],
    VARIANTS[variant],
    "transition-[transform,background-color,border-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed",
    className,
  );
}

type ButtonProps = ComponentProps<"button"> & ButtonStyleOptions;

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    />
  );
}
