import type { ComponentProps } from "react";
import { cn } from "./cn";

const VARIANTS = {
  primary:
    "bg-primary font-medium text-white hover:bg-primary-hover disabled:opacity-60",
  secondary:
    "border border-card-border bg-card font-medium hover:bg-raised",
  success:
    "bg-success font-medium text-white hover:brightness-95 disabled:opacity-40",
  danger:
    "bg-danger font-medium text-white hover:brightness-95 disabled:opacity-40",
};

const SIZES = {
  xs: "rounded-md px-3 py-1.5 text-xs",
  sm: "rounded-lg px-3 py-1.5 text-sm",
  md: "rounded-lg px-4 py-2.5 text-sm",
  lg: "rounded-lg px-5 py-3 text-base",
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
