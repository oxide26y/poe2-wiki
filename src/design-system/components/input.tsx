import * as React from "react";
import { cn } from "@/lib/utils";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: InputSize;
  label?: string;
  hint?: string;
  error?: string;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  containerClassName?: string;
}

const SIZE_CLASSES: Record<InputSize, string> = {
  sm: "h-8 text-[13px]",
  md: "h-9 text-[14px]",
  lg: "h-10 text-[14px]",
};

/** UI-003: Dark-obsidian text input with gold focus ring, label, hint, and error state. */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      size = "md",
      label,
      hint,
      error,
      leftSlot,
      rightSlot,
      disabled,
      className,
      containerClassName,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const messageId = `${inputId}-msg`;
    const hasMessage = Boolean(error || hint);

    return (
      <div className={cn("w-full space-y-1.5", containerClassName)}>
        {label ? (
          <label
            htmlFor={inputId}
            className="ds-type-small block font-medium text-[var(--ds-text-primary)]"
          >
            {label}
          </label>
        ) : null}

        <div
          className={cn(
            "relative flex items-center rounded-[var(--ds-radius-md)] border bg-[var(--ds-bg-input)] transition-colors duration-[var(--ds-duration-fast)]",
            error
              ? "border-[var(--ds-danger)] focus-within:ring-2 focus-within:ring-[var(--ds-danger)]/50"
              : "border-[var(--ds-border-default)] focus-within:border-[var(--ds-gold-primary)] focus-within:ring-2 focus-within:ring-[var(--ds-gold-primary)]/40",
            disabled && "opacity-50 pointer-events-none"
          )}
        >
          {leftSlot ? (
            <span
              aria-hidden="true"
              className="pl-3 text-[var(--ds-text-muted)] inline-flex shrink-0 items-center"
            >
              {leftSlot}
            </span>
          ) : null}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={hasMessage ? messageId : undefined}
            className={cn(
              "w-full min-w-0 bg-transparent px-3 text-[var(--ds-text-primary)] placeholder:text-[var(--ds-text-muted)] focus:outline-none disabled:cursor-not-allowed",
              leftSlot && "pl-2",
              rightSlot && "pr-2",
              SIZE_CLASSES[size],
              className
            )}
            {...props}
          />

          {rightSlot ? (
            <span className="pr-2.5 inline-flex shrink-0 items-center">{rightSlot}</span>
          ) : null}
        </div>

        {error ? (
          <p id={messageId} className="ds-type-caption text-[var(--ds-danger)]">
            {error}
          </p>
        ) : hint ? (
          <p id={messageId} className="ds-type-caption text-[var(--ds-text-muted)]">
            {hint}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
