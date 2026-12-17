import type { ComponentProps, ReactNode } from "react";
import { Icon, Input } from "../ui";
import { cn } from "../ui/cn";

/** A radio or checkbox that looks like a big button, with a check mark when chosen (not colour alone). */
export function ChoiceButton({
  type = "radio",
  name,
  checked,
  disabled,
  invalid,
  onChange,
  children,
}: {
  type?: "radio" | "checkbox";
  name: string;
  checked: boolean;
  disabled?: boolean;
  invalid?: boolean;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label
      className={cn(
        "relative flex min-h-14 cursor-pointer items-center justify-center rounded-xl border-2 px-3 py-2 text-center text-base font-semibold leading-tight transition-colors duration-150",
        "has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary",
        checked
          ? "border-primary bg-primary text-white"
          : "border-field-border bg-card text-foreground hover:border-foreground",
        disabled && "cursor-not-allowed border-dashed bg-raised text-muted line-through decoration-1 hover:border-field-border",
        invalid && !checked && !disabled && "border-danger",
      )}
    >
      <input
        type={type}
        name={name}
        className="sr-only"
        checked={checked}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        onChange={onChange}
      />
      {checked && <Icon name="check" size={16} className="absolute right-2 top-2" />}
      <span className="no-underline">{children}</span>
    </label>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-base font-medium text-danger">
      <Icon name="alert" size={20} className="mt-0.5 shrink-0" />
      {message}
    </p>
  );
}

export function TextField({
  id,
  label,
  hint,
  error,
  onValueChange,
  className,
  ...props
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  onValueChange: (value: string) => void;
} & Omit<ComponentProps<typeof Input>, "onChange" | "id">) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-lg font-semibold">{label}</label>
      {hint && <p id={`${id}-hint`} className="mb-2 text-base text-muted">{hint}</p>}
      <Input
        {...props}
        id={id}
        name={id}
        size="lg"
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={error ? "border-danger" : undefined}
        onChange={(event) => onValueChange(event.target.value)}
      />
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
