"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "./icon-button";

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  side?: "left" | "right";
  widthClassName?: string;
  children: React.ReactNode;
}

/** UI-014: Slide-over drawer for 1024px favorites collection and mobile/tablet filter panels. */
export function Drawer({
  open,
  onOpenChange,
  title,
  side = "right",
  widthClassName = "w-80 max-w-[90vw]",
  children,
}: DrawerProps) {
  const titleId = React.useId();
  const closeRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onOpenChange(false);
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex bg-black/70 backdrop-blur-xs",
        side === "right" ? "justify-end" : "justify-start"
      )}
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "flex h-full flex-col bg-[var(--ds-bg-panel)] p-4 shadow-[var(--ds-shadow-elevated)]",
          side === "right"
            ? "border-l border-[var(--ds-gold-border)]"
            : "border-r border-[var(--ds-gold-border)]",
          widthClassName
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--ds-border-subtle)] pb-3">
          <h2 id={titleId} className="ds-type-panel font-semibold text-[var(--ds-gold-bright)]">
            {title}
          </h2>
          <IconButton
            ref={closeRef}
            aria-label="关闭抽屉"
            variant="ghost"
            size="sm"
            icon={<X className="h-4 w-4" />}
            onClick={() => onOpenChange(false)}
          />
        </div>
        <div className="ds-scrollbar mt-3 flex-1 overflow-y-auto pr-1">{children}</div>
      </aside>
    </div>
  );
}
