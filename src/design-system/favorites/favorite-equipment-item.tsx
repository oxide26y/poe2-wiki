"use client";

import * as React from "react";
import { Gem, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { GameBadge, IconButton, type GameBadgeTone } from "@/design-system/components";
import type { FavoriteEquipment, FavoriteEquipmentRarity } from "@/domain/favorites";

export interface FavoriteEquipmentItemProps {
  item: FavoriteEquipment;
  onSelect?: (item: FavoriteEquipment) => void;
  onRemove?: (id: string) => void;
  className?: string;
}

const RARITY_LABELS: Record<FavoriteEquipmentRarity, string> = {
  normal: "普通",
  magic: "魔法",
  rare: "稀有",
  unique: "传奇",
};

const RARITY_BADGE_TONES: Record<FavoriteEquipmentRarity, GameBadgeTone> = {
  normal: "neutral",
  magic: "arcane",
  rare: "gold",
  unique: "warning",
};

const RARITY_TEXT_STYLES: Record<FavoriteEquipmentRarity, string> = {
  normal: "text-[var(--ds-rarity-normal)]",
  magic: "text-[var(--ds-rarity-magic)]",
  rare: "text-[var(--ds-rarity-rare)]",
  unique: "text-[var(--ds-rarity-unique)]",
};

const RARITY_BORDER_STYLES: Record<FavoriteEquipmentRarity, string> = {
  normal: "border-l-[var(--ds-rarity-normal)]",
  magic: "border-l-[var(--ds-rarity-magic)]",
  rare: "border-l-[var(--ds-rarity-rare)]",
  unique: "border-l-[var(--ds-rarity-unique)]",
};

/** FAV-004: Favorited equipment item card with rarity styling, slot/ilvl metadata, and mod summary. */
export function FavoriteEquipmentItem({
  item,
  onSelect,
  onRemove,
  className,
}: FavoriteEquipmentItemProps) {
  return (
    <article
      className={cn(
        "group rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] border-l-2 bg-[var(--ds-bg-card)] p-2.5 transition-colors hover:border-[var(--ds-gold-border)] hover:bg-[var(--ds-bg-hover)]",
        RARITY_BORDER_STYLES[item.rarity],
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
              <Gem
                className={cn("h-3.5 w-3.5 shrink-0", RARITY_TEXT_STYLES[item.rarity])}
                aria-hidden="true"
              />
              <span
                className={cn(
                  "ds-type-small truncate font-medium",
                  RARITY_TEXT_STYLES[item.rarity]
                )}
              >
                {item.name}
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <Gem
                className={cn("h-3.5 w-3.5 shrink-0", RARITY_TEXT_STYLES[item.rarity])}
                aria-hidden="true"
              />
              <span
                className={cn(
                  "ds-type-small truncate font-medium",
                  RARITY_TEXT_STYLES[item.rarity]
                )}
              >
                {item.name}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            <GameBadge tone={RARITY_BADGE_TONES[item.rarity]} size="sm">
              {RARITY_LABELS[item.rarity]}
            </GameBadge>
            <span className="ds-type-caption truncate text-[var(--ds-text-secondary)]">
              {item.slot ? `${item.slot} · ${item.baseType}` : item.baseType}
            </span>
            {typeof item.itemLevel === "number" ? (
              <span className="ds-type-caption ds-type-numeric text-[var(--ds-text-muted)]">
                ilvl {item.itemLevel}
              </span>
            ) : null}
          </div>
        </div>

        {onRemove ? (
          <IconButton
            variant="ghost"
            size="xs"
            aria-label={`移除收藏装备 ${item.name}`}
            icon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => onRemove(item.id)}
            className="text-[var(--ds-text-muted)] hover:text-[var(--ds-danger)]"
          />
        ) : null}
      </div>

      {item.mods.length > 0 ? (
        <ul className="mt-2 space-y-0.5 border-t border-[var(--ds-border-subtle)] pt-1.5">
          {item.mods.slice(0, 3).map((mod) => (
            <li key={mod} className="ds-type-caption truncate text-[var(--ds-text-secondary)]">
              {mod}
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
