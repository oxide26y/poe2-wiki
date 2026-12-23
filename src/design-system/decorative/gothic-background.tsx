import React from "react";
import { cn } from "@/lib/utils";

export type GothicBackgroundVariant = "header" | "hero" | "panel";

export interface GothicBackgroundProps {
  variant?: GothicBackgroundVariant;
  className?: string;
}

/** DEC-006: Layered gothic arch & cosmic night sky backdrop without baked-in text. */
export function GothicBackground({ variant = "hero", className }: GothicBackgroundProps) {
  const isHeader = variant === "header";
  const gradient = isHeader
    ? "linear-gradient(120deg, rgba(8, 11, 16, 0.82) 0%, rgba(14, 20, 32, 0.56) 55%, rgba(22, 20, 38, 0.42) 100%)"
    : variant === "hero"
      ? "radial-gradient(ellipse at 72% 30%, rgba(152, 96, 217, 0.24) 0%, rgba(99, 124, 232, 0.12) 38%, rgba(8, 11, 16, 0.98) 78%)"
      : "linear-gradient(160deg, #10151C 0%, #0B1016 100%)";

  return (
    <div
      aria-hidden="true"
      data-gothic-variant={variant}
      className={cn("pointer-events-none absolute inset-0 overflow-hidden select-none", className)}
      style={{ background: isHeader ? "#080B10" : gradient }}
    >
      {isHeader ? (
        <>
          <div
            className="absolute inset-0 bg-cover bg-right bg-no-repeat opacity-75"
            style={{
              backgroundImage: 'url("/assets/decorations/header-gothic-bg.jpg")',
            }}
          />
          <div className="absolute inset-0" style={{ background: gradient }} />
        </>
      ) : (
        <div
          className="absolute inset-0 bg-no-repeat bg-right-top opacity-80"
          style={{
            backgroundImage: 'url("/assets/decorations/gothic-arch-backdrop.svg")',
            backgroundSize: "cover",
          }}
        />
      )}
      <div
        className="absolute inset-x-0 bottom-0 h-16"
        style={{
          background: "linear-gradient(180deg, transparent 0%, rgba(8, 11, 16, 0.85) 100%)",
        }}
      />
    </div>
  );
}
