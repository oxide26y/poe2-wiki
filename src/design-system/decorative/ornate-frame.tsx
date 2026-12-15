import React from "react";
import { cn } from "@/lib/utils";
import { CornerOrnament, type CornerSize, type CornerTone } from "./corner-ornament";

export type OrnateFrameVariant = "plain" | "ornate" | "featured" | "astral";
export type OrnateFramePadding = "none" | "sm" | "md" | "lg";

export interface OrnateFrameProps extends React.HTMLAttributes<HTMLElement> {
  variant?: OrnateFrameVariant;
  padding?: OrnateFramePadding;
  corners?: boolean;
  cornerSize?: CornerSize;
  as?: "div" | "section" | "article" | "aside";
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<OrnateFrameVariant, string> = {
  plain: "ds-panel-surface",
  ornate: "ds-ornate-border",
  featured: "ds-featured-border",
  astral: "ds-astral-border",
};

const PADDING_CLASSES: Record<OrnateFramePadding, string> = {
  none: "p-0",
  sm: "p-3",
  md: "p-4",
  lg: "p-6",
};

/** DEC-001: Reusable dark-fantasy framed container with optional corner ornaments. */
export function OrnateFrame({
  variant = "ornate",
  padding = "md",
  corners,
  cornerSize = "sm",
  as: Tag = "div",
  className,
  children,
  ...rest
}: OrnateFrameProps) {
  const showCorners = corners ?? variant !== "plain";
  const cornerTone: CornerTone =
    variant === "astral" ? "arcane" : variant === "featured" ? "bright" : "gold";

  return (
    <Tag
      className={cn(
        "relative overflow-hidden transition-colors",
        VARIANT_CLASSES[variant],
        PADDING_CLASSES[padding],
        className
      )}
      {...rest}
    >
      {showCorners ? (
        <>
          <CornerOrnament position="top-left" size={cornerSize} tone={cornerTone} />
          <CornerOrnament position="top-right" size={cornerSize} tone={cornerTone} />
          <CornerOrnament position="bottom-left" size={cornerSize} tone={cornerTone} />
          <CornerOrnament position="bottom-right" size={cornerSize} tone={cornerTone} />
        </>
      ) : null}
      <div className="relative z-10">{children}</div>
    </Tag>
  );
}
