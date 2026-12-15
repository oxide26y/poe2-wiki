import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type CheckboxTone = "gold" | "route-a" | "route-b" | "route-c" | "route-d";

export interface CheckboxProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> {
  label: string;
  description?: string;
  tone?: CheckboxTone;
}

const CHECKED_STYLES: Record<CheckboxTone, string> = {
  gold: "border-[var(--ds-gold-primary)] bg-[var(--ds-gold-dark)] text-[var(--ds-gold-bright)]",
  "route-a": "border-[var(--ds-route-a)] bg-[var(--ds-route-a)]/20 text-[var(--ds-route-a)]",
  "route-b": "border-[var(--ds-route-b)] bg-[var(--ds-route-b)]/20 text-[var(--ds-route-b)]",
  "route-c": "border-[var(--ds-route-c)] bg-[var(--ds-route-c)]/20 text-[var(--ds-route-c)]",
  "route-d": "border-[var(--ds-route-d)] bg-[var(--ds-route-d)]/20 text-[var(--ds-route-d)]",
};

/** UI-006: Accessible dark-fantasy checkbox supporting route-colored indicators. */
export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ id, label, description, tone = "gold", checked, disabled, className, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "group inline-flex items-start gap-2.5 select-none",
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
          className
        )}
      >
        <span className="relative mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            {...props}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none inline-flex h-4 w-4 items-center justify-center rounded-[var(--ds-radius-xs)] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--ds-gold-primary)] peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-[var(--ds-bg-base)]",
              checked
                ? CHECKED_STYLES[tone]
                : "border-[var(--ds-border-default)] bg-[var(--ds-bg-input)] text-transparent group-hover:border-[var(--ds-gold-border)]"
            )}
          >
            <Check className="h-3 w-3 stroke-[2.5]" />
          </span>
        </span>

        <span className="min-w-0 space-y-0.5">
          <span className="ds-type-small block text-[var(--ds-text-primary)] leading-snug">
            {label}
          </span>
          {description ? (
            <span className="ds-type-caption block text-[var(--ds-text-muted)]">{description}</span>
          ) : null}
        </span>
      </label>
    );
  }
);

Checkbox.displayName = "Checkbox";
