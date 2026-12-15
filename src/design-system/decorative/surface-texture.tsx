import React from "react";
import { cn } from "@/lib/utils";

export type SurfaceTexturePattern = "stone" | "astral-chart" | "grid";

export interface SurfaceTextureProps {
  pattern?: SurfaceTexturePattern;
  opacity?: number;
  className?: string;
}

/** DEC-005: Low-contrast tiled stone, astral chart, or geometric overlay texture. */
export function SurfaceTexture({
  pattern = "stone",
  opacity = 0.28,
  className,
}: SurfaceTextureProps) {
  const clampedOpacity = Math.min(1, Math.max(0, opacity));

  const backgroundImage =
    pattern === "stone"
      ? 'url("/assets/decorations/surface-stone-noise.svg")'
      : pattern === "astral-chart"
        ? "radial-gradient(circle at 22% 28%, rgba(212, 183, 128, 0.16) 0, rgba(212, 183, 128, 0) 42%), repeating-radial-gradient(circle at 80% 70%, rgba(120, 96, 68, 0.14) 0 1px, transparent 1px 28px)"
        : "linear-gradient(to right, rgba(212, 183, 128, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(212, 183, 128, 0.08) 1px, transparent 1px)";

  const backgroundSize =
    pattern === "stone" ? "64px 64px" : pattern === "grid" ? "24px 24px" : "cover";

  return (
    <div
      aria-hidden="true"
      data-texture-pattern={pattern}
      className={cn("pointer-events-none absolute inset-0 select-none", className)}
      style={{
        opacity: clampedOpacity,
        backgroundImage,
        backgroundSize,
      }}
    />
  );
}
