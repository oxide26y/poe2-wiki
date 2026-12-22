"use client";

import * as React from "react";
import { Shield, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { GameBadge, IconButton, Tag } from "@/design-system/components";
import type { FavoriteBuild } from "@/domain/favorites";

export interface FavoriteBuildItemProps {
  item: FavoriteBuild;
  onSelect?: (item: FavoriteBuild) => void;
  onRemove?: (id: string) => void;
  className?: string;
}

/** FAV-003: Compact favorited build card displaying class, patch badge, tags, and remove trigger. */
export function FavoriteBuildItem({ item, onSelect, onRemove, className }: FavoriteBuildItemProps) {
  const classSummary = item.ascendancy ? `${item.className} · ${item.ascendancy}` : item.className;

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
              <Shield
                className="h-3.5 w-3.5 shrink-0 text-[var(--ds-gold-primary)]"
                aria-hidden="true"
              />
              <span className="ds-type-small truncate font-medium text-[var(--ds-text-primary)] group-hover:text-[var(--ds-gold-bright)]">
                {item.title}
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <Shield
                className="h-3.5 w-3.5 shrink-0 text-[var(--ds-gold-primary)]"
                aria-hidden="true"
              />
              <span className="ds-type-small truncate font-medium text-[var(--ds-text-primary)]">
                {item.title}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="ds-type-caption truncate text-[var(--ds-text-secondary)]">
              {classSummary}
            </span>
            {item.patch ? (
              <GameBadge tone="gold" size="sm">
                {item.patch}
              </GameBadge>
            ) : null}
          </div>
        </div>

        {onRemove ? (
          <IconButton
            variant="ghost"
            size="xs"
            aria-label={`移除收藏 BD ${item.title}`}
            icon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => onRemove(item.id)}
            className="text-[var(--ds-text-muted)] hover:text-[var(--ds-danger)]"
          />
        ) : null}
      </div>

      {item.tags.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1">
          {item.tags.slice(0, 3).map((tag) => (
            <Tag key={tag} tone="default">
              {tag}
            </Tag>
          ))}
        </div>
      ) : null}

      {item.notes ? (
        <p className="ds-type-caption mt-1.5 line-clamp-2 text-[var(--ds-text-muted)]">
          {item.notes}
        </p>
      ) : null}
    </article>
  );
}
