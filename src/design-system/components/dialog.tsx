"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { OrnateFrame } from "../decorative";
import { IconButton } from "./icon-button";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<DialogProps["size"]>, string> = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
};

/** UI-013: Accessible modal dialog framed in OrnateFrame with Escape & backdrop close. */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  size = "md",
  footer,
  children,
  className,
}: DialogProps) {
  const titleId = React.useId();
  const descId = React.useId();
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const lastFocusedRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onOpenChange(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      lastFocusedRef.current?.focus();
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <OrnateFrame
        variant="featured"
        padding="lg"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className={cn("w-full", SIZE_CLASSES[size], className)}
      >
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-[var(--ds-border-subtle)] pb-3">
            <div className="min-w-0 space-y-1">
              <h2 id={titleId} className="ds-type-card font-semibold text-[var(--ds-gold-bright)]">
                {title}
              </h2>
              {description ? (
                <p id={descId} className="ds-type-small text-[var(--ds-text-secondary)]">
                  {description}
                </p>
              ) : null}
            </div>
            <IconButton
              ref={closeRef}
              aria-label="关闭弹窗"
              variant="ghost"
              size="sm"
              icon={<X className="h-4 w-4" />}
              onClick={() => onOpenChange(false)}
            />
          </div>

          <div className="ds-type-body text-[var(--ds-text-primary)]">{children}</div>

          {footer ? (
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--ds-border-subtle)] pt-3">
              {footer}
            </div>
          ) : null}
        </div>
      </OrnateFrame>
    </div>
  );
}
