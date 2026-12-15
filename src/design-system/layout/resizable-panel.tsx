"use client";

import * as React from "react";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ResizablePanelProps {
  width?: number;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  edge?: "left" | "right";
  label?: string;
  onWidthChange?: (width: number) => void;
  className?: string;
  children: React.ReactNode;
}

function clampWidth(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, Math.round(val)));
}

/** LAYOUT-009: Keyboard- and pointer-accessible resizable workbench side panel. */
export function ResizablePanel({
  width,
  defaultWidth = 248,
  minWidth = 180,
  maxWidth = 420,
  edge = "left",
  label = "调整分析面板宽度",
  onWidthChange,
  className,
  children,
}: ResizablePanelProps) {
  const [internalWidth, setInternalWidth] = React.useState(() =>
    clampWidth(defaultWidth, minWidth, maxWidth)
  );
  const [isDragging, setIsDragging] = React.useState(false);

  const currentWidth = clampWidth(width !== undefined ? width : internalWidth, minWidth, maxWidth);

  const commitWidth = React.useCallback(
    (next: number) => {
      const clamped = clampWidth(next, minWidth, maxWidth);
      if (width === undefined) {
        setInternalWidth(clamped);
      }
      onWidthChange?.(clamped);
    },
    [maxWidth, minWidth, onWidthChange, width]
  );

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = currentWidth;
    setIsDragging(true);

    function onPointerMove(moveEvent: PointerEvent) {
      const delta = moveEvent.clientX - startX;
      const signedDelta = edge === "left" ? -delta : delta;
      commitWidth(startWidth + signedDelta);
    }

    function onPointerUp() {
      setIsDragging(false);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    }

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 32 : 12;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      commitWidth(currentWidth + (edge === "left" ? step : -step));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      commitWidth(currentWidth + (edge === "left" ? -step : step));
    } else if (event.key === "Home") {
      event.preventDefault();
      commitWidth(minWidth);
    } else if (event.key === "End") {
      event.preventDefault();
      commitWidth(maxWidth);
    }
  }

  const handleBar = (
    <div
      role="separator"
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={minWidth}
      aria-valuemax={maxWidth}
      aria-valuenow={currentWidth}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      className={cn(
        "group hidden w-2 shrink-0 cursor-col-resize items-center justify-center transition-colors select-none @[800px]:flex",
        "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ds-gold-primary)]",
        isDragging ? "bg-[var(--ds-gold-primary)]/25" : "hover:bg-[var(--ds-gold-border)]/25"
      )}
      title={`${label} (${currentWidth}px)`}
    >
      <GripVertical
        className={cn(
          "h-4 w-4 transition-colors",
          isDragging
            ? "text-[var(--ds-gold-bright)]"
            : "text-[var(--ds-text-muted)] group-hover:text-[var(--ds-gold-primary)]"
        )}
      />
    </div>
  );

  return (
    <div
      data-panel-width={currentWidth}
      style={{ ["--ds-resizable-width" as string]: `${currentWidth}px` }}
      className={cn(
        "flex w-full min-w-0 shrink-0 items-stretch @[800px]:w-[var(--ds-resizable-width)]",
        className
      )}
    >
      {edge === "left" ? handleBar : null}
      <div className="min-w-0 flex-1">{children}</div>
      {edge === "right" ? handleBar : null}
    </div>
  );
}
