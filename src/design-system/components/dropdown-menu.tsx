"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { OrnateButton, type OrnateButtonProps } from "./ornate-button";

export interface DropdownMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  danger?: boolean;
  dividerBefore?: boolean;
  onSelect: () => void;
}

export interface DropdownMenuProps {
  triggerLabel: string;
  triggerVariant?: OrnateButtonProps["variant"];
  triggerSize?: OrnateButtonProps["size"];
  items: readonly DropdownMenuItem[];
  align?: "left" | "right";
  className?: string;
}

/** UI-015: Accessible action menu for planner import/export and route card context actions. */
export function DropdownMenu({
  triggerLabel,
  triggerVariant = "secondary",
  triggerSize = "sm",
  items,
  align = "left",
  className,
}: DropdownMenuProps) {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    function onOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  function focusEnabled(from: number, step: 1 | -1) {
    for (let i = 0; i < items.length; i += 1) {
      const idx = (from + step * (i + 1) + items.length) % items.length;
      if (!items[idx]?.disabled) {
        itemRefs.current[idx]?.focus();
        return;
      }
    }
  }

  return (
    <div ref={rootRef} className={cn("relative inline-block", className)}>
      <OrnateButton
        variant={triggerVariant}
        size={triggerSize}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        rightIcon={
          <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
        }
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setTimeout(() => focusEnabled(-1, 1), 0);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
      >
        {triggerLabel}
      </OrnateButton>

      {open ? (
        <div
          id={menuId}
          role="menu"
          className={cn(
            "absolute z-50 mt-1.5 min-w-[180px] rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-elevated)] p-1 shadow-[var(--ds-shadow-elevated)]",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          {items.map((item, idx) => (
            <React.Fragment key={item.id}>
              {item.dividerBefore ? (
                <div role="separator" className="my-1 h-px bg-[var(--ds-border-subtle)]" />
              ) : null}
              <button
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  if (item.disabled) return;
                  item.onSelect();
                  setOpen(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    focusEnabled(idx, 1);
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    focusEnabled(idx, -1);
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    setOpen(false);
                  }
                }}
                className={cn(
                  "flex w-full items-center gap-2 rounded-[var(--ds-radius-xs)] px-2.5 py-1.5 ds-type-small text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ds-gold-primary)] disabled:opacity-40 disabled:pointer-events-none",
                  item.danger
                    ? "text-[#f2b5b5] hover:bg-[#3a1b20]"
                    : "text-[var(--ds-text-primary)] hover:bg-[var(--ds-bg-hover)] hover:text-[var(--ds-gold-bright)]"
                )}
              >
                {item.icon ? (
                  <span className="inline-flex shrink-0 items-center" aria-hidden="true">
                    {item.icon}
                  </span>
                ) : null}
                <span>{item.label}</span>
              </button>
            </React.Fragment>
          ))}
        </div>
      ) : null}
    </div>
  );
}
