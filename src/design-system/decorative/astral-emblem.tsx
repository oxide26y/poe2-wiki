import React from "react";
import { cn } from "@/lib/utils";

export type AstralEmblemSize = "sm" | "md" | "lg";

export interface AstralEmblemProps {
  size?: AstralEmblemSize | number;
  glow?: boolean;
  decorative?: boolean;
  label?: string;
  className?: string;
}

const SIZE_MAP: Record<AstralEmblemSize, number> = {
  sm: 36,
  md: 64,
  lg: 96,
};

/** DEC-004: Celestial astrolabe & compass SVG emblem used in the desktop sidebar crest and showcases. */
export function AstralEmblem({
  size = "md",
  glow = true,
  decorative = true,
  label = "PoE2 Wiki Astral Emblem",
  className,
}: AstralEmblemProps) {
  const px = typeof size === "number" ? size : SIZE_MAP[size];
  const gradientId = React.useId();

  return (
    <span
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? "true" : undefined}
      className={cn("inline-flex shrink-0 items-center justify-center select-none", className)}
      style={{
        width: px,
        height: px,
        filter: glow ? "drop-shadow(0 0 12px rgba(212, 183, 128, 0.25))" : undefined,
      }}
    >
      <svg
        width={px}
        height={px}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={gradientId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F0D8A4" stopOpacity="0.95" />
            <stop offset="48%" stopColor="#D4B780" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#9860D9" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle
          cx="60"
          cy="60"
          r="56"
          stroke="var(--ds-gold-border, #786044)"
          strokeWidth="1"
          strokeOpacity="0.75"
        />
        <circle
          cx="60"
          cy="60"
          r="48"
          stroke="var(--ds-gold-primary, #D4B780)"
          strokeWidth="1.2"
          strokeDasharray="3 4"
        />
        <circle
          cx="60"
          cy="60"
          r="36"
          stroke="var(--ds-gold-primary, #D4B780)"
          strokeWidth="1"
          strokeOpacity="0.85"
        />
        <circle
          cx="60"
          cy="60"
          r="22"
          stroke="var(--ds-arcane-blue, #637CE8)"
          strokeWidth="0.9"
          strokeOpacity="0.55"
        />
        <circle cx="60" cy="60" r="18" fill={`url(#${gradientId})`} />
        <path
          d="M60 4V116M4 60H116M20.4 20.4L99.6 99.6M99.6 20.4L20.4 99.6"
          stroke="var(--ds-gold-primary, #D4B780)"
          strokeWidth="0.9"
          strokeOpacity="0.6"
        />
        <path
          d="M60 12L66 54L108 60L66 66L60 108L54 66L12 60L54 54L60 12Z"
          stroke="var(--ds-gold-bright, #F0D8A4)"
          strokeWidth="1.2"
          fill="rgba(212, 183, 128, 0.14)"
        />
        <circle cx="60" cy="60" r="4" fill="var(--ds-gold-bright, #F0D8A4)" />
        <circle cx="60" cy="12" r="2" fill="var(--ds-gold-primary, #D4B780)" />
        <circle cx="60" cy="108" r="2" fill="var(--ds-gold-primary, #D4B780)" />
        <circle cx="12" cy="60" r="2" fill="var(--ds-gold-primary, #D4B780)" />
        <circle cx="108" cy="60" r="2" fill="var(--ds-gold-primary, #D4B780)" />
      </svg>
    </span>
  );
}
