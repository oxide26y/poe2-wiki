import React from "react";
import { cn } from "@/lib/utils";

export type CornerPosition = "top-left" | "top-right" | "bottom-left" | "bottom-right";
export type CornerSize = "sm" | "md" | "lg";
export type CornerTone = "gold" | "bright" | "arcane";

export interface CornerOrnamentProps {
  position: CornerPosition;
  size?: CornerSize;
  tone?: CornerTone;
  className?: string;
}

const POSITION_CLASSES: Record<CornerPosition, string> = {
  "top-left": "top-1 left-1",
  "top-right": "top-1 right-1 rotate-90",
  "bottom-right": "bottom-1 right-1 rotate-180",
  "bottom-left": "bottom-1 left-1 -rotate-90",
};

const SIZE_PX: Record<CornerSize, number> = {
  sm: 14,
  md: 20,
  lg: 28,
};

const TONE_STROKES: Record<CornerTone, { primary: string; secondary: string; jewel: string }> = {
  gold: {
    primary: "var(--ds-gold-primary, #D4B780)",
    secondary: "var(--ds-gold-border, #786044)",
    jewel: "var(--ds-gold-bright, #F0D8A4)",
  },
  bright: {
    primary: "var(--ds-gold-bright, #F0D8A4)",
    secondary: "var(--ds-gold-primary, #D4B780)",
    jewel: "var(--ds-gold-bright, #F0D8A4)",
  },
  arcane: {
    primary: "var(--ds-arcane-purple, #9860D9)",
    secondary: "var(--ds-arcane-blue, #637CE8)",
    jewel: "var(--ds-route-a, #61D8D6)",
  },
};

/** DEC-002: Classical engraved metallic corner ornament SVG. */
export function CornerOrnament({
  position,
  size = "md",
  tone = "gold",
  className,
}: CornerOrnamentProps) {
  const px = SIZE_PX[size];
  const colors = TONE_STROKES[tone];

  return (
    <span
      aria-hidden="true"
      data-corner-position={position}
      className={cn(
        "pointer-events-none absolute select-none",
        POSITION_CLASSES[position],
        className
      )}
      style={{ width: px, height: px }}
    >
      <svg
        width={px}
        height={px}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M1 27V7L7 1H27" stroke={colors.primary} strokeWidth="1.5" />
        <path d="M4.5 23V9.5L9.5 4.5H23" stroke={colors.secondary} strokeWidth="1" />
        <path d="M7 1L9.5 4.5L7 7L4.5 4.5L7 1Z" fill={colors.jewel} />
        <circle cx="1.5" cy="26.5" r="1" fill={colors.primary} />
        <circle cx="26.5" cy="1.5" r="1" fill={colors.primary} />
      </svg>
    </span>
  );
}
