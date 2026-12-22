import * as React from "react";
import { cn } from "@/lib/utils";
import { GameBadge } from "../components";

export type CurrencyOrbKind = "divine" | "chaos" | "exalted";

export interface CurrencyValueProps {
  amount: number;
  currency: CurrencyOrbKind;
  label?: string;
  showSampleTag?: boolean;
  size?: "sm" | "md";
  className?: string;
}

const CURRENCY_META: Readonly<
  Record<
    CurrencyOrbKind,
    {
      zhName: string;
      shortCode: string;
      colorVar: string;
      badgeTone: "gold" | "arcane" | "warning";
    }
  >
> = {
  divine: {
    zhName: "神圣石",
    shortCode: "D",
    colorVar: "var(--ds-rarity-currency)",
    badgeTone: "gold",
  },
  chaos: {
    zhName: "混沌石",
    shortCode: "C",
    colorVar: "var(--ds-arcane-purple)",
    badgeTone: "arcane",
  },
  exalted: {
    zhName: "崇高石",
    shortCode: "EX",
    colorVar: "var(--ds-route-c)",
    badgeTone: "warning",
  },
};

function formatCurrencyAmount(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return "0";
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(1);
}

/** ANALYSIS-007: Divine / Chaos / Exalted orb value badge with explicit 示例 marker (never live trade price). */
export function CurrencyValue({
  amount,
  currency,
  label,
  showSampleTag = true,
  size = "md",
  className,
}: CurrencyValueProps) {
  const meta = CURRENCY_META[currency];
  const formatted = formatCurrencyAmount(amount);

  return (
    <span
      data-currency={currency}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[var(--ds-radius-badge)] border border-[var(--ds-gold-border)]/70 bg-[var(--ds-bg-card)] px-2",
        size === "sm" ? "h-6 text-[12px]" : "h-7 text-[13px]",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border border-white/25 text-[9px] font-bold text-[var(--ds-bg-base)]"
        style={{ backgroundColor: meta.colorVar }}
      >
        {meta.shortCode.slice(0, 1)}
      </span>

      <span className="ds-type-numeric font-semibold text-[var(--ds-gold-bright)]">
        {formatted}
      </span>

      <span className="text-[var(--ds-text-primary)]">{label ?? meta.zhName}</span>

      {showSampleTag ? (
        <GameBadge tone={meta.badgeTone} size="sm" className="h-4 px-1 text-[10px]">
          示例
        </GameBadge>
      ) : null}
    </span>
  );
}
