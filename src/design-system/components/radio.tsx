import * as React from "react";
import { cn } from "@/lib/utils";

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name: string;
  options: readonly RadioOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  label?: string;
  orientation?: "vertical" | "horizontal";
  disabled?: boolean;
  className?: string;
}

/** UI-007: Accessible dark-fantasy radio group built on native radio inputs. */
export function RadioGroup({
  name,
  options,
  value,
  onValueChange,
  label,
  orientation = "vertical",
  disabled = false,
  className,
}: RadioGroupProps) {
  const groupId = React.useId();

  return (
    <div
      role="radiogroup"
      aria-labelledby={label ? groupId : undefined}
      className={cn("space-y-2", className)}
    >
      {label ? (
        <div id={groupId} className="ds-type-small font-medium text-[var(--ds-text-primary)]">
          {label}
        </div>
      ) : null}
      <div
        className={cn(
          "flex gap-3",
          orientation === "vertical" ? "flex-col" : "flex-row flex-wrap items-center"
        )}
      >
        {options.map((opt) => {
          const itemDisabled = Boolean(disabled || opt.disabled);
          const selected = opt.value === value;
          return (
            <label
              key={opt.value}
              className={cn(
                "group inline-flex items-start gap-2.5 select-none",
                itemDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
              )}
            >
              <span className="relative mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center">
                <input
                  type="radio"
                  name={name}
                  value={opt.value}
                  checked={selected}
                  disabled={itemDisabled}
                  onChange={() => onValueChange?.(opt.value)}
                  className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none inline-flex h-4 w-4 items-center justify-center rounded-full border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--ds-gold-primary)]",
                    selected
                      ? "border-[var(--ds-gold-primary)] bg-[var(--ds-gold-dark)]"
                      : "border-[var(--ds-border-default)] bg-[var(--ds-bg-input)] group-hover:border-[var(--ds-gold-border)]"
                  )}
                >
                  {selected ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--ds-gold-bright)]" />
                  ) : null}
                </span>
              </span>
              <span className="min-w-0 space-y-0.5">
                <span className="ds-type-small block text-[var(--ds-text-primary)] leading-snug">
                  {opt.label}
                </span>
                {opt.description ? (
                  <span className="ds-type-caption block text-[var(--ds-text-muted)]">
                    {opt.description}
                  </span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
