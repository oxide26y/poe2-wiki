"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { GameTabs, type GameTabItem, type GameTabsTone } from "@/design-system/components";
import type { FavoriteCategory } from "@/domain/favorites";

export interface FavoritesTabsProps {
  value: FavoriteCategory;
  onValueChange: (category: FavoriteCategory) => void;
  counts: Record<FavoriteCategory, number>;
  tone?: GameTabsTone;
  ariaLabel?: string;
  className?: string;
}

const FAVORITE_TAB_LABELS: Record<FavoriteCategory, string> = {
  builds: "BD",
  equipment: "装备",
  passivePlans: "天赋方案",
};

const FAVORITE_TAB_ORDER: readonly FavoriteCategory[] = ["builds", "equipment", "passivePlans"];

/** FAV-002: Three-category favorites switcher (`BD` / `装备` / `天赋方案`) with live item counts. */
export function FavoritesTabs({
  value,
  onValueChange,
  counts,
  tone = "gold",
  ariaLabel = "收藏分类标签",
  className,
}: FavoritesTabsProps) {
  const items: GameTabItem[] = React.useMemo(
    () =>
      FAVORITE_TAB_ORDER.map((category) => ({
        value: category,
        label: FAVORITE_TAB_LABELS[category],
        count: counts[category] ?? 0,
      })),
    [counts]
  );

  return (
    <GameTabs
      items={items}
      value={value}
      onValueChange={(next) => {
        if (next === "builds" || next === "equipment" || next === "passivePlans") {
          onValueChange(next);
        }
      }}
      tone={tone}
      ariaLabel={ariaLabel}
      className={cn(
        "[&_[role=tablist]]:flex [&_[role=tablist]]:w-full [&_[role=tablist]]:gap-1 [&_[role=tablist]]:p-0.5 [&_[role=tab]]:h-7 [&_[role=tab]]:flex-auto [&_[role=tab]]:justify-center [&_[role=tab]]:gap-0.5 [&_[role=tab]]:px-1.5 [&_[role=tab]]:text-xs [&_[role=tab]]:whitespace-nowrap",
        className
      )}
    />
  );
}
