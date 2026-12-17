import type { ComponentProps } from "react";
import { cn } from "./cn";

const FIELD_BASE =
  "w-full rounded-lg border-2 border-field-border bg-card px-4 text-base text-foreground placeholder:text-muted hover:border-foreground/60 focus:border-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";

const FIELD_SIZES = {
  md: "py-2.5",
  lg: "py-3",
};

type FieldSize = keyof typeof FIELD_SIZES;

// Inputs and selects have a native numeric `size` attribute, which we replace with our own.
type InputProps = Omit<ComponentProps<"input">, "size"> & { size?: FieldSize };
type SelectProps = Omit<ComponentProps<"select">, "size"> & { size?: FieldSize };
type TextareaProps = ComponentProps<"textarea"> & { size?: FieldSize };

export function Input({ size = "md", className, ...props }: InputProps) {
  return <input className={cn(FIELD_BASE, FIELD_SIZES[size], className)} {...props} />;
}

export function Select({ size = "md", className, ...props }: SelectProps) {
  return <select className={cn(FIELD_BASE, FIELD_SIZES[size], className)} {...props} />;
}

export function Textarea({ size = "md", className, ...props }: TextareaProps) {
  return <textarea className={cn(FIELD_BASE, FIELD_SIZES[size], className)} {...props} />;
}

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cn("mb-2 block text-base font-semibold", className)} {...props} />;
}

export function FormError({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      className={cn("rounded-lg bg-danger-soft px-4 py-3 text-base text-danger", className)}
      {...props}
    />
  );
}
