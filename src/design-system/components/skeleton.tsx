import * as React from "react";
import { cn } from "@/lib/utils";

export type SkeletonVariant = "text" | "rect" | "circle" | "card";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
}

const VARIANT_CLASSES: Record<SkeletonVariant, string> = {
  text: "h-4 w-full rounded-[var(--ds-radius-xs)]",
  rect: "h-10 w-full rounded-[var(--ds-radius-sm)]",
  circle: "h-10 w-10 rounded-full",
  card: "h-24 w-full rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)]",
};

/** UI-016: Loading placeholder skeleton respecting prefers-reduced-motion. */
export function Skeleton({
  variant = "text",
  width,
  height,
  className,
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse bg-[var(--ds-bg-elevated)]/85",
        VARIANT_CLASSES[variant],
        className
      )}
      style={{
        width,
        height,
        ...style,
      }}
      {...props}
    />
  );
}
