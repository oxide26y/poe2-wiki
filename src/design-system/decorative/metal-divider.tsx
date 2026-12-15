import React from "react";
import { cn } from "@/lib/utils";

export type MetalDividerVariant = "diamond" | "star" | "plain";

export interface MetalDividerProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: MetalDividerVariant;
  label?: string;
}

/** DEC-003: Tapered metallic divider with optional diamond/star center emblem or label. */
export function MetalDivider({
  variant = "diamond",
  label,
  className,
  ...rest
}: MetalDividerProps) {
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      aria-label={label}
      className={cn("relative flex w-full items-center gap-3 py-1 select-none", className)}
      {...rest}
    >
      <span
        aria-hidden="true"
        className="h-px flex-1"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(120, 96, 68, 0.85) 65%, var(--ds-gold-primary, #D4B780) 100%)",
        }}
      />

      {label ? (
        <span className="ds-type-caption inline-flex items-center gap-1.5 px-1 font-medium tracking-wider text-[var(--ds-gold-primary)] uppercase">
          <span aria-hidden="true" className="text-[9px]">
            ◆
          </span>
          <span>{label}</span>
          <span aria-hidden="true" className="text-[9px]">
            ◆
          </span>
        </span>
      ) : variant !== "plain" ? (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
          {variant === "star" ? (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path
                d="M9 1L10.8 7.2L17 9L10.8 10.8L9 17L7.2 10.8L1 9L7.2 7.2L9 1Z"
                fill="var(--ds-gold-dark, #453727)"
                stroke="var(--ds-gold-primary, #D4B780)"
                strokeWidth="1.1"
              />
              <circle cx="9" cy="9" r="1.5" fill="var(--ds-gold-bright, #F0D8A4)" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M7 1.5L12.5 7L7 12.5L1.5 7L7 1.5Z"
                fill="var(--ds-gold-dark, #453727)"
                stroke="var(--ds-gold-primary, #D4B780)"
                strokeWidth="1.2"
              />
              <circle cx="7" cy="7" r="1.4" fill="var(--ds-gold-bright, #F0D8A4)" />
            </svg>
          )}
        </span>
      ) : null}

      <span
        aria-hidden="true"
        className="h-px flex-1"
        style={{
          background:
            "linear-gradient(90deg, var(--ds-gold-primary, #D4B780) 0%, rgba(120, 96, 68, 0.85) 35%, transparent 100%)",
        }}
      />
    </div>
  );
}
