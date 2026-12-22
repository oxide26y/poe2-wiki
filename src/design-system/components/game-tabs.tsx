"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface GameTabItem {
  value: string;
  label: string;
  count?: number;
  disabled?: boolean;
  content?: React.ReactNode;
}

export type GameTabsTone = "cyan" | "gold" | "arcane";

export interface GameTabsProps {
  items: readonly GameTabItem[];
  value: string;
  onValueChange: (value: string) => void;
  tone?: GameTabsTone;
  ariaLabel?: string;
  tabTestIdPrefix?: string;
  className?: string;
  panelClassName?: string;
}

const ACTIVE_TAB_STYLES: Record<GameTabsTone, string> = {
  cyan: "border-[var(--ds-route-a)]/80 bg-gradient-to-b from-[#17464b] to-[#0f2930] text-[#d9ffff] shadow-[0_0_12px_rgba(97,216,214,0.22)]",
  gold: "border-[var(--ds-gold-primary)] bg-gradient-to-b from-[#33271a] to-[#1c1610] text-[var(--ds-gold-bright)] shadow-[var(--ds-glow-gold)]",
  arcane:
    "border-[var(--ds-arcane-purple)] bg-gradient-to-b from-[#2b1b42] to-[#171226] text-[var(--ds-text-primary)] shadow-[var(--ds-glow-arcane-purple)]",
};

/** UI-008: 32px desktop game workbench tabs with cyan/gold/arcane active gradients & ArrowLeft/Right navigation. */
export function GameTabs({
  items,
  value,
  onValueChange,
  tone = "cyan",
  ariaLabel = "切换视图",
  tabTestIdPrefix,
  className,
  panelClassName,
}: GameTabsProps) {
  const baseId = React.useId();
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const activeItem = items.find((item) => item.value === value);

  function moveFocus(currentIndex: number, step: 1 | -1 | "home" | "end") {
    const enabledIndices = items
      .map((item, idx) => (!item.disabled ? idx : -1))
      .filter((idx) => idx >= 0);
    if (enabledIndices.length === 0) return;

    let targetIndex = enabledIndices[0];
    if (step === "end") {
      targetIndex = enabledIndices[enabledIndices.length - 1];
    } else if (step !== "home") {
      const pos = enabledIndices.indexOf(currentIndex);
      const nextPos = (pos + step + enabledIndices.length) % enabledIndices.length;
      targetIndex = enabledIndices[nextPos];
    }

    const nextItem = items[targetIndex];
    if (nextItem) {
      onValueChange(nextItem.value);
      tabRefs.current[targetIndex]?.focus();
    }
  }

  return (
    <div className={cn("w-full space-y-3", className)}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="inline-flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-input)] p-1 ds-scrollbar"
      >
        {items.map((item, idx) => {
          const active = item.value === value;
          return (
            <button
              key={item.value}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`${baseId}-tab-${item.value}`}
              data-testid={tabTestIdPrefix ? `${tabTestIdPrefix}-${item.value}` : undefined}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`${baseId}-panel-${item.value}`}
              tabIndex={active ? 0 : -1}
              disabled={item.disabled}
              onClick={() => !item.disabled && onValueChange(item.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  moveFocus(idx, 1);
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  moveFocus(idx, -1);
                } else if (e.key === "Home") {
                  e.preventDefault();
                  moveFocus(idx, "home");
                } else if (e.key === "End") {
                  e.preventDefault();
                  moveFocus(idx, "end");
                }
              }}
              className={cn(
                "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[var(--ds-radius-xs)] border px-3 ds-type-small font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-gold-primary)] disabled:opacity-40 disabled:pointer-events-none",
                active
                  ? ACTIVE_TAB_STYLES[tone]
                  : "border-transparent bg-transparent text-[var(--ds-text-secondary)] hover:bg-[var(--ds-bg-hover)] hover:text-[var(--ds-text-primary)]"
              )}
            >
              <span>{item.label}</span>
              {typeof item.count === "number" ? (
                <span className="ds-type-numeric text-[11px] opacity-80">({item.count})</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {activeItem?.content !== undefined ? (
        <div
          id={`${baseId}-panel-${activeItem.value}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.value}`}
          className={cn(panelClassName)}
        >
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
