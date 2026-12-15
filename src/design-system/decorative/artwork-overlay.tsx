import React from "react";
import { cn } from "@/lib/utils";

export type ArtworkOverlayDirection = "left" | "right" | "bottom" | "radial";
export type ArtworkOverlayScrim = "light" | "medium" | "heavy";

export interface ArtworkOverlayProps {
  direction?: ArtworkOverlayDirection;
  scrim?: ArtworkOverlayScrim;
  goldTint?: boolean;
  className?: string;
}

const SCRIM_ALPHA: Record<ArtworkOverlayScrim, number> = {
  light: 0.58,
  medium: 0.78,
  heavy: 0.92,
};

/** DEC-008: Smooth dark scrim overlay ensuring foreground typography contrast over card/banner artwork. */
export function ArtworkOverlay({
  direction = "left",
  scrim = "medium",
  goldTint = false,
  className,
}: ArtworkOverlayProps) {
  const alpha = SCRIM_ALPHA[scrim];

  const baseGradient =
    direction === "left"
      ? `linear-gradient(90deg, rgba(8, 11, 16, ${alpha}) 0%, rgba(16, 21, 28, ${alpha * 0.75}) 52%, rgba(8, 11, 16, 0.18) 100%)`
      : direction === "right"
        ? `linear-gradient(270deg, rgba(8, 11, 16, ${alpha}) 0%, rgba(16, 21, 28, ${alpha * 0.75}) 52%, rgba(8, 11, 16, 0.18) 100%)`
        : direction === "bottom"
          ? `linear-gradient(0deg, rgba(8, 11, 16, ${alpha}) 0%, rgba(16, 21, 28, ${alpha * 0.55}) 55%, rgba(8, 11, 16, 0.12) 100%)`
          : `radial-gradient(circle at 50% 50%, rgba(16, 21, 28, 0.25) 0%, rgba(8, 11, 16, ${alpha}) 85%)`;

  return (
    <div
      aria-hidden="true"
      data-overlay-direction={direction}
      className={cn("pointer-events-none absolute inset-0 select-none", className)}
      style={{
        background: goldTint
          ? `${baseGradient}, linear-gradient(135deg, rgba(212, 183, 128, 0.1) 0%, transparent 60%)`
          : baseGradient,
      }}
    />
  );
}
