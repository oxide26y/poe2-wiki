"use client";

import * as React from "react";
import { GitBranch, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { GameBadge, IconButton, Tag } from "@/design-system/components";
import type { FavoritePassivePlan, FavoriteRouteColor } from "@/domain/favorites";

export interface FavoritePassivePlanItemProps {
  item: FavoritePassivePlan;
  onSelect?: (item: FavoritePassivePlan) => void;
  onRemove?: (id: string) => void;
  className?: string;
}

const ROUTE_DOT_STYLE: Record<FavoriteRouteColor, string> = {
  a: "bg-[var(--ds-route-a)]",
  b: "bg-[var(--ds-route-b)]",
  c: "bg-[var(--ds-route-c)]",
  d: "bg-[var(--ds-route-d)]",
};

const ROUTE_TEXT_STYLE: Record<FavoriteRouteColor, string> = {
  a: "text-[var(--ds-route-a)]",
  b: "text-[var(--ds-route-b)]",
  c: "text-[var(--ds-route-c)]",
  d: "text-[var(--ds-route-d)]",
};

/** FAV-005: Favorited passive-tree route plan card with route color dot, point count, and keystones. */
export function FavoritePassivePlanItem({
  item,
  onSelect,
  onRemove,
  className,
}: FavoritePassivePlanItemProps) {
  const pointsLabel =
    typeof item.pointBudget === "number"
      ? `${item.pointsUsed}/${item.pointBudget} 点`
      : `${item.pointsUsed} 点`;

  return (
    <article
      className={cn(
        "group rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-2.5 transition-colors hover:border-[var(--ds-gold-border)] hover:bg-[var(--ds-bg-hover)]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          {onSelect ? (
            <button
              type="button"
              onClick={() => onSelect(item)}
              className="flex w-full items-center gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-gold-primary)] rounded-[var(--ds-radius-xs)]"
            >
              <span
                aria-hidden="true"
                className={cn("h-2 w-2 shrink-0 rounded-full", ROUTE_DOT_STYLE[item.routeColor])}
              />
              <GitBranch
                className={cn("h-3.5 w-3.5 shrink-0", ROUTE_TEXT_STYLE[item.routeColor])}
                aria-hidden="true"
              />
              <span className="ds-type-small truncate font-medium text-[var(--ds-text-primary)] group-hover:text-[var(--ds-gold-bright)]">
                {item.name}
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn("h-2 w-2 shrink-0 rounded-full", ROUTE_DOT_STYLE[item.routeColor])}
              />
              <GitBranch
                className={cn("h-3.5 w-3.5 shrink-0", ROUTE_TEXT_STYLE[item.routeColor])}
                aria-hidden="true"
              />
              <span className="ds-type-small truncate font-medium text-[var(--ds-text-primary)]">
                {item.name}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            {item.ascendancy ? (
              <GameBadge tone="cyan" size="sm">
                {item.ascendancy}
              </GameBadge>
            ) : null}
            <span className="ds-type-caption ds-type-numeric text-[var(--ds-text-secondary)]">
              {pointsLabel}
            </span>
          </div>
        </div>

        {onRemove ? (
          <IconButton
            variant="ghost"
            size="xs"
            aria-label={`移除收藏天赋方案 ${item.name}`}
            icon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => onRemove(item.id)}
            className="text-[var(--ds-text-muted)] hover:text-[var(--ds-danger)]"
          />
        ) : null}
      </div>

      {item.keystones.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1">
          {item.keystones.slice(0, 3).map((ks) => (
            <Tag key={ks} tone="cyan">
              {ks}
            </Tag>
          ))}
        </div>
      ) : null}
    </article>
  );
}
