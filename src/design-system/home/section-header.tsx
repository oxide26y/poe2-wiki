import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { MetalDivider } from "../decorative";
import { GameBadge } from "../components";

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  badgeText?: string;
  icon?: React.ReactNode;
  moreHref?: string;
  moreLabel?: string;
  showDivider?: boolean;
  className?: string;
}

/** HOME-009: Ornate section header uniting serif heading, optional count badge, MetalDivider, and action link. */
export function SectionHeader({
  title,
  subtitle,
  badgeText,
  icon,
  moreHref,
  moreLabel = "查看全部",
  showDivider = true,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          {icon ? (
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-card)] text-[var(--ds-gold-primary)]">
              {icon}
            </span>
          ) : null}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="ds-type-section truncate text-[var(--ds-gold-bright)]">{title}</h2>
              {badgeText ? (
                <GameBadge tone="gold" size="sm">
                  {badgeText}
                </GameBadge>
              ) : null}
            </div>
            {subtitle ? (
              <p className="ds-type-caption truncate text-[var(--ds-text-muted)]">{subtitle}</p>
            ) : null}
          </div>
        </div>

        {moreHref ? (
          <Link
            href={moreHref}
            className="ds-type-small inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[var(--ds-gold-primary)] transition-colors hover:text-[var(--ds-gold-bright)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-gold-primary)]"
          >
            <span>{moreLabel}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </div>

      {showDivider ? <MetalDivider variant="diamond" /> : null}
    </div>
  );
}
