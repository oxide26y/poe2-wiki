import * as React from "react";
import { cn } from "@/lib/utils";

export type GameBadgeTone =
  "gold" | "arcane" | "cyan" | "success" | "warning" | "danger" | "neutral";

export interface GameBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: GameBadgeTone;
  size?: "sm" | "md";
  diamond?: boolean;
}

const TONE_CLASSES: Record<GameBadgeTone, string> = {
  gold: "border-[var(--ds-gold-border)] bg-[var(--ds-gold-dark)]/80 text-[var(--ds-gold-bright)]",
  arcane: "border-[var(--ds-arcane-purple)]/70 bg-[#251838] text-[#e5d2ff]",
  cyan: "border-[var(--ds-route-a)]/65 bg-[#123238] text-[var(--ds-route-a)]",
  success: "border-[var(--ds-success)]/65 bg-[#1b2917] text-[var(--ds-success)]",
  warning: "border-[var(--ds-warning)]/65 bg-[#2d2313] text-[var(--ds-warning)]",
  danger: "border-[var(--ds-danger)]/65 bg-[#2d1618] text-[#f2b5b5]",
  neutral:
    "border-[var(--ds-border-default)] bg-[var(--ds-bg-card)] text-[var(--ds-text-secondary)]",
};

/** UI-009: Compact 20-24px game metadata badge with 3px radius and optional diamond glyph. */
export function GameBadge({
  tone = "gold",
  size = "md",
  diamond = false,
  className,
  children,
  ...props
}: GameBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[var(--ds-radius-badge)] border text-[12px] leading-none font-medium whitespace-nowrap",
        size === "sm" ? "h-5 px-1.5" : "h-6 px-2",
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    >
      {diamond ? (
        <span aria-hidden="true" className="text-[8px] leading-none">
          ◆
        </span>
      ) : null}
      <span>{children}</span>
    </span>
  );
}
