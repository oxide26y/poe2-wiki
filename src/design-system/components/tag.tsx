import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type TagTone = "default" | "gold" | "arcane" | "cyan";

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: TagTone;
  active?: boolean;
  onRemove?: () => void;
  removeLabel?: string;
}

const TAG_TONES: Record<TagTone, string> = {
  default:
    "border-[var(--ds-border-default)] bg-[var(--ds-bg-card)] text-[var(--ds-text-secondary)]",
  gold: "border-[var(--ds-gold-border)] bg-[var(--ds-gold-dark)]/60 text-[var(--ds-gold-bright)]",
  arcane: "border-[var(--ds-arcane-purple)]/60 bg-[#221633] text-[#d9c1fa]",
  cyan: "border-[var(--ds-route-a)]/55 bg-[#122a30] text-[var(--ds-route-a)]",
};

/** UI-010: Compact tag chip for builds, items, and skill categories with optional removal action. */
export function Tag({
  tone = "default",
  active = false,
  onRemove,
  removeLabel = "移除标签",
  className,
  children,
  ...props
}: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1 rounded-[var(--ds-radius-badge)] border px-2 text-[11px] leading-none font-medium whitespace-nowrap transition-colors",
        TAG_TONES[tone],
        active && "border-[var(--ds-gold-primary)] text-[var(--ds-gold-bright)]",
        className
      )}
      {...props}
    >
      <span>{children}</span>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel}
          className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[var(--ds-radius-xs)] opacity-75 hover:bg-white/10 hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ds-gold-primary)]"
        >
          <X className="h-2.5 w-2.5" aria-hidden="true" />
        </button>
      ) : null}
    </span>
  );
}
