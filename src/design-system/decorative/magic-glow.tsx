import React from "react";
import { cn } from "@/lib/utils";

export type MagicGlowTone = "gold" | "arcane-purple" | "arcane-blue" | "route-a" | "route-b";
export type MagicGlowIntensity = "subtle" | "medium" | "strong";
export type MagicGlowPosition = "center" | "top-right" | "bottom-left";

export interface MagicGlowProps {
  tone?: MagicGlowTone;
  intensity?: MagicGlowIntensity;
  position?: MagicGlowPosition;
  className?: string;
}

const TONE_RGB: Record<MagicGlowTone, string> = {
  gold: "212, 183, 128",
  "arcane-purple": "152, 96, 217",
  "arcane-blue": "99, 124, 232",
  "route-a": "97, 216, 214",
  "route-b": "184, 121, 237",
};

const INTENSITY_ALPHA: Record<MagicGlowIntensity, number> = {
  subtle: 0.14,
  medium: 0.24,
  strong: 0.38,
};

const POSITION_ORIGIN: Record<MagicGlowPosition, string> = {
  center: "50% 50%",
  "top-right": "82% 18%",
  "bottom-left": "18% 82%",
};

/** DEC-007: Controlled astral/gold ambient glow reserved for focus highlights and active routes. */
export function MagicGlow({
  tone = "arcane-purple",
  intensity = "subtle",
  position = "top-right",
  className,
}: MagicGlowProps) {
  const rgb = TONE_RGB[tone];
  const alpha = INTENSITY_ALPHA[intensity];
  const origin = POSITION_ORIGIN[position];

  return (
    <div
      aria-hidden="true"
      data-glow-tone={tone}
      className={cn("pointer-events-none absolute inset-0 select-none", className)}
      style={{
        background: `radial-gradient(circle at ${origin}, rgba(${rgb}, ${alpha}) 0%, rgba(${rgb}, 0) 62%)`,
      }}
    />
  );
}
