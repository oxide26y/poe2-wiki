"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Filter, Layers, Search, Shield, Sparkles, Swords, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CATEGORY_ZH_LABELS,
  DEFENCE_TYPE_ZH_LABELS,
  filterItems,
  getItemCategoryFacets,
  getItemSlotCounts,
  RARITY_ZH_LABELS,
  SLOT_ZH_LABELS,
  slugifyItemCategory,
  type AttributeFilterOption,
  type DefenceFilterOption,
  type DefenceType,
  type ItemCatalog,
  type ItemEntry,
  type ItemRarity,
  type ItemRarityFilter,
  type ItemSlot,
  type ItemSlotFilter,
} from "@/domain/items";
import { cn } from "@/lib/utils";

export interface ItemsDirectoryProps {
  catalog: ItemCatalog;
  initialQuery?: string;
  initialItemId?: string;
  initialSlot?: ItemSlotFilter;
  initialRarity?: ItemRarityFilter;
  initialCategory?: string;
  initialDefence?: DefenceFilterOption;
  initialAttribute?: AttributeFilterOption;
}

const PAGE_SIZE = 36;

const RARITY_TABS: Array<{ value: ItemRarityFilter; label: string }> = [
  { value: "all", label: "全部" },
  { value: "base", label: "底材 Base" },
  { value: "unique", label: "暗金 Unique" },
];

const SLOT_TABS: Array<{ value: ItemSlotFilter; label: string }> = [
  { value: "all", label: "全部位" },
  { value: "weapon", label: "武器" },
  { value: "armour", label: "防具" },
  { value: "accessory", label: "饰品" },
  { value: "flask", label: "药剂 / 护符" },
  { value: "jewel", label: "珠宝" },
];

const DEFENCE_OPTIONS: Array<{ value: DefenceFilterOption; label: string }> = [
  { value: "all", label: "全部防御" },
  { value: "armour", label: "护甲 Armour" },
  { value: "evasion", label: "闪避 Evasion" },
  { value: "energy_shield", label: "能量护盾 ES" },
  { value: "ward", label: "护佑 Ward" },
  { value: "hybrid", label: "复合防御" },
  { value: "none", label: "无防御" },
];

const ATTRIBUTE_OPTIONS: Array<{ value: AttributeFilterOption; label: string }> = [
  { value: "ALL", label: "全部属性" },
  { value: "STR", label: "力量 STR" },
  { value: "DEX", label: "敏捷 DEX" },
  { value: "INT", label: "智慧 INT" },
  { value: "NONE", label: "无属性需求" },
];

function getRarityBadgeStyle(rarity: ItemRarity): string {
  return rarity === "unique"
    ? "border-[#b87333]/75 bg-[#332013]/85 text-[#f2b379]"
    : "border-white/15 bg-[#17171c] text-zinc-200";
}

function getDefenceBadgeStyle(def: DefenceType): string {
  switch (def) {
    case "armour":
      return "border-red-500/35 bg-red-500/10 text-red-200";
    case "evasion":
      return "border-emerald-500/35 bg-emerald-500/10 text-emerald-200";
    case "energy_shield":
      return "border-sky-500/35 bg-sky-500/10 text-sky-200";
    case "ward":
      return "border-violet-500/35 bg-violet-500/10 text-violet-200";
  }
}

interface StatItem {
  label: string;
  value: string;
}

function buildItemKeyStats(item: ItemEntry): StatItem[] {
  const stats: StatItem[] = [];
  const w = item.weaponStats;
  if (w) {
    if (w.physicalMin !== undefined && w.physicalMax !== undefined) {
      stats.push({ label: "物理伤害", value: `${w.physicalMin}-${w.physicalMax}` });
    }
    if (w.fireMin !== undefined && w.fireMax !== undefined) {
      stats.push({ label: "火焰伤害", value: `${w.fireMin}-${w.fireMax}` });
    }
    if (w.coldMin !== undefined && w.coldMax !== undefined) {
      stats.push({ label: "冰霜伤害", value: `${w.coldMin}-${w.coldMax}` });
    }
    if (w.lightningMin !== undefined && w.lightningMax !== undefined) {
      stats.push({ label: "闪电伤害", value: `${w.lightningMin}-${w.lightningMax}` });
    }
    if (w.chaosMin !== undefined && w.chaosMax !== undefined) {
      stats.push({ label: "混沌伤害", value: `${w.chaosMin}-${w.chaosMax}` });
    }
    if (w.attackRate !== undefined) {
      stats.push({ label: "攻速 APS", value: `${w.attackRate}/s` });
    }
    if (w.critChance !== undefined) {
      stats.push({ label: "基础暴击", value: `${w.critChance}%` });
    }
    if (w.range !== undefined) {
      stats.push({ label: "攻击距离", value: `${w.range}` });
    }
    if (w.reloadTime !== undefined) {
      stats.push({ label: "装填时间", value: `${w.reloadTime}s` });
    }
  }

  const d = item.defenceStats;
  if (d) {
    if (d.armour !== undefined && d.armour > 0) {
      stats.push({ label: "护甲 Armour", value: `${d.armour}` });
    }
    if (d.evasion !== undefined && d.evasion > 0) {
      stats.push({ label: "闪避 Evasion", value: `${d.evasion}` });
    }
    if (d.energyShield !== undefined && d.energyShield > 0) {
      stats.push({ label: "能量护盾 ES", value: `${d.energyShield}` });
    }
    if (d.ward !== undefined && d.ward > 0) {
      stats.push({ label: "护佑 Ward", value: `${d.ward}` });
    }
    if (d.blockChance !== undefined && d.blockChance > 0) {
      stats.push({ label: "格挡率", value: `${d.blockChance}%` });
    }
    if (d.movementPenalty !== undefined && d.movementPenalty > 0) {
      stats.push({
        label: "移速惩罚",
        value: `-${Number((d.movementPenalty * 100).toFixed(1))}%`,
      });
    }
  }

  const f = item.flaskStats;
  if (f) {
    if (f.life !== undefined && f.life > 0) {
      stats.push({ label: "恢复生命", value: `${f.life}` });
    }
    if (f.mana !== undefined && f.mana > 0) {
      stats.push({ label: "恢复魔力", value: `${f.mana}` });
    }
    if (f.duration !== undefined && f.duration > 0) {
      stats.push({ label: "持续时间", value: `${f.duration}s` });
    }
    if (f.chargesUsed !== undefined && f.chargesMax !== undefined) {
      stats.push({ label: "充能消耗", value: `${f.chargesUsed}/${f.chargesMax}` });
    }
  }

  if (item.spirit !== undefined && item.spirit > 0) {
    stats.push({ label: "精魂 Spirit", value: `+${item.spirit}` });
  }
  if (item.charmLimit !== undefined && item.charmLimit > 0) {
    stats.push({ label: "护符栏位", value: `${item.charmLimit}` });
  }
  if (item.socketLimit !== undefined && item.socketLimit > 0) {
    stats.push({ label: "插槽上限", value: `${item.socketLimit}` });
  }

  return stats;
}

function formatReqSummary(item: ItemEntry): string {
  const parts: string[] = [];
  if (item.reqLevel > 0) parts.push(`Lv.${item.reqLevel}`);
  if (item.reqStr > 0) parts.push(`STR ${item.reqStr}`);
  if (item.reqDex > 0) parts.push(`DEX ${item.reqDex}`);
  if (item.reqInt > 0) parts.push(`INT ${item.reqInt}`);
  return parts.length > 0 ? parts.join(" · ") : "无等级/属性需求";
}

function getSlotLabel(slot: ItemSlot): string {
  return SLOT_ZH_LABELS[slot] ?? slot;
}

function getCategoryLabel(category: string): string {
  const zh = CATEGORY_ZH_LABELS[category];
  return zh ? `${zh} (${category})` : category;
}

/** Vaal Codex Dark-Gold interactive PoE2 1.0.0 Equipment Bases & Uniques Directory. */
export function ItemsDirectory({
  catalog,
  initialQuery = "",
  initialItemId = "",
  initialSlot = "all",
  initialRarity = "all",
  initialCategory = "all",
  initialDefence = "all",
  initialAttribute = "ALL",
}: ItemsDirectoryProps) {
  const [rarity, setRarity] = useState<ItemRarityFilter>(initialRarity);
  const [slot, setSlot] = useState<ItemSlotFilter>(initialSlot);
  const [category, setCategory] = useState<string>(initialCategory);
  const [defenceType, setDefenceType] = useState<DefenceFilterOption>(initialDefence);
  const [attribute, setAttribute] = useState<AttributeFilterOption>(initialAttribute);
  const [query, setQuery] = useState<string>(initialQuery);
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_SIZE);
  const [selectedItem, setSelectedItem] = useState<ItemEntry | null>(() => {
    if (!initialItemId) return null;
    const normalized = initialItemId.trim().toLowerCase();
    return (
      catalog.items.find(
        (item) => item.id.toLowerCase() === normalized || item.name.toLowerCase() === normalized
      ) ?? null
    );
  });

  const closeItemDetail = useCallback(() => {
    setSelectedItem(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("item");
      const next = url.searchParams.toString();
      window.history.replaceState(null, "", next ? `${url.pathname}?${next}` : url.pathname);
    }
  }, []);

  useEffect(() => {
    if (!selectedItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeItemDetail();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedItem, closeItemDetail]);

  const rarityCounts = useMemo(() => {
    let base = 0;
    let unique = 0;
    for (const item of catalog.items) {
      if (item.rarity === "base") base += 1;
      else unique += 1;
    }
    return { all: catalog.items.length, base, unique };
  }, [catalog.items]);

  const slotCounts = useMemo(() => getItemSlotCounts(catalog.items), [catalog.items]);

  const categoryFacets = useMemo(
    () => getItemCategoryFacets(catalog.items, slot),
    [catalog.items, slot]
  );

  const filteredItems = useMemo(
    () =>
      filterItems(catalog.items, {
        rarity,
        slot,
        category,
        defenceType,
        attribute,
        query,
      }),
    [attribute, catalog.items, category, defenceType, query, rarity, slot]
  );

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleLimit),
    [filteredItems, visibleLimit]
  );

  const hasActiveFilters =
    rarity !== "all" ||
    slot !== "all" ||
    category !== "all" ||
    defenceType !== "all" ||
    attribute !== "ALL" ||
    query.trim().length > 0;

  const resetAllFilters = () => {
    setRarity("all");
    setSlot("all");
    setCategory("all");
    setDefenceType("all");
    setAttribute("ALL");
    setQuery("");
    setVisibleLimit(PAGE_SIZE);
  };

  const openItemDetail = (item: ItemEntry) => {
    setSelectedItem(item);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("item", item.id);
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    }
  };

  const normalizedActiveCatSlug = category !== "all" ? slugifyItemCategory(category) : "all";

  return (
    <div className="space-y-5">
      {/* Filter & Search Panel */}
      <section className="rounded-xl border border-white/10 bg-[#17171c] p-4 sm:p-5 space-y-4">
        {/* Rarity Toggle + Keyword / Affix Search */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
            role="tablist"
            aria-label="按稀有度筛选装备"
          >
            {RARITY_TABS.map((tab) => {
              const active = rarity === tab.value;
              const count = rarityCounts[tab.value];
              return (
                <Button
                  key={tab.value}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "outline"}
                  data-testid={`item-rarity-${tab.value}`}
                  onClick={() => {
                    setRarity(tab.value);
                    setVisibleLimit(PAGE_SIZE);
                  }}
                  className="shrink-0 min-h-[40px] sm:min-h-[36px]"
                >
                  <span>{tab.label}</span>
                  <span className="text-[11px] opacity-80 tabular-nums">({count})</span>
                </Button>
              );
            })}
          </div>

          <div className="relative flex-1 min-w-0 lg:max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#d3bc8e]/80"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              data-testid="items-search-input"
              aria-label="筛选装备名称、底材或词缀关键词"
              placeholder="搜索装备名、底材或词缀（如 Headhunter / 猎首 / Energy Shield / 移速）..."
              className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#111112]/90 py-2.5 pl-9 pr-9 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#d3bc8e]"
            />
            {query ? (
              <button
                type="button"
                aria-label="清空装备搜索"
                onClick={() => {
                  setQuery("");
                  setVisibleLimit(PAGE_SIZE);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-zinc-400 hover:text-zinc-100"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            ) : null}
          </div>
        </div>

        {/* Slot Tabs (Single-row scroll on mobile) */}
        <div
          className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar border-t border-white/10 pt-3 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          role="tablist"
          aria-label="按装备部位筛选"
        >
          <span className="inline-flex shrink-0 items-center gap-1 text-xs text-zinc-400">
            <Swords className="h-3.5 w-3.5 text-[#d3bc8e]" aria-hidden />
            <span>部位：</span>
          </span>
          {SLOT_TABS.map((tab) => {
            const active = slot === tab.value;
            const count = slotCounts[tab.value];
            return (
              <Button
                key={tab.value}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                data-testid={`item-slot-${tab.value}`}
                onClick={() => {
                  setSlot(tab.value);
                  setCategory("all");
                  setVisibleLimit(PAGE_SIZE);
                }}
                className="shrink-0 min-h-[36px]"
              >
                <span>{tab.label}</span>
                <span className="text-[11px] opacity-80 tabular-nums">({count})</span>
              </Button>
            );
          })}
        </div>

        {/* Dynamic Category Chips scoped to active slot */}
        <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-white/10 pt-3 pb-1 text-xs sm:flex-wrap sm:overflow-visible sm:pb-0">
          <span className="inline-flex shrink-0 items-center gap-1 text-zinc-400">
            <Filter className="h-3.5 w-3.5 text-[#d3bc8e]" aria-hidden />
            <span>细分类型：</span>
          </span>
          <button
            type="button"
            data-testid="item-cat-all"
            onClick={() => {
              setCategory("all");
              setVisibleLimit(PAGE_SIZE);
            }}
            className={cn(
              "inline-flex min-h-[34px] shrink-0 items-center rounded-full border px-3 py-1 transition-colors",
              category === "all"
                ? "border-[#d3bc8e] bg-[#2b2417] text-[#e6d2aa]"
                : "border-white/10 bg-[#1e1e24] text-zinc-300 hover:border-[#684d2f]"
            )}
          >
            全部类型
          </button>
          {categoryFacets.map((facet) => {
            const active = category === facet.category || normalizedActiveCatSlug === facet.slug;
            return (
              <button
                key={facet.category}
                type="button"
                data-testid={`item-cat-${facet.slug}`}
                onClick={() => {
                  setCategory(facet.category);
                  setVisibleLimit(PAGE_SIZE);
                }}
                className={cn(
                  "inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full border px-3 py-1 transition-colors",
                  active
                    ? "border-[#d3bc8e] bg-[#2b2417] text-[#e6d2aa]"
                    : "border-white/10 bg-[#1e1e24] text-zinc-300 hover:border-[#684d2f]"
                )}
              >
                <span>{facet.zhLabel}</span>
                <span className="text-[10px] text-zinc-400 tabular-nums">({facet.count})</span>
              </button>
            );
          })}
        </div>

        {/* Defence Type Filter */}
        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar border-t border-white/10 pt-3 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <span className="inline-flex shrink-0 items-center gap-1 text-xs text-zinc-400">
            <Shield className="h-3.5 w-3.5 text-[#d3bc8e]" aria-hidden />
            <span>防御类型：</span>
          </span>
          {DEFENCE_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              type="button"
              size="sm"
              variant={defenceType === opt.value ? "default" : "outline"}
              data-testid={`item-def-${opt.value}`}
              onClick={() => {
                setDefenceType(opt.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              className="shrink-0 min-h-[36px]"
            >
              {opt.label}
            </Button>
          ))}
        </div>

        {/* Attribute Requirement Filter */}
        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar border-t border-white/10 pt-3 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <span className="inline-flex shrink-0 items-center gap-1 text-xs text-zinc-400">
            <Layers className="h-3.5 w-3.5 text-[#d3bc8e]" aria-hidden />
            <span>属性需求：</span>
          </span>
          {ATTRIBUTE_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              type="button"
              size="sm"
              variant={attribute === opt.value ? "default" : "outline"}
              data-testid={`item-attr-${opt.value}`}
              onClick={() => {
                setAttribute(opt.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              className="shrink-0 min-h-[36px]"
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </section>

      {/* Result Count Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
        <span data-testid="items-result-count" className="min-w-0 break-words tabular-nums">
          共筛选出 {filteredItems.length} / {catalog.items.length} 件装备（当前展示{" "}
          {visibleItems.length} 件）
        </span>
        <button
          type="button"
          data-testid="items-reset-filters"
          onClick={resetAllFilters}
          className={cn(
            "shrink-0 underline underline-offset-4 transition-colors",
            hasActiveFilters
              ? "text-[#d3bc8e] hover:text-[#e6d2aa]"
              : "text-zinc-500 hover:text-zinc-300"
          )}
        >
          重置全部筛选
        </button>
      </div>

      {/* Item Cards Grid */}
      {visibleItems.length === 0 ? (
        <section className="rounded-xl border border-white/10 bg-[#17171c] p-6 text-center space-y-2">
          <p className="text-sm text-zinc-200 break-words">
            当前筛选条件下暂无匹配的装备底材或暗金。
          </p>
          <p className="text-xs text-zinc-400 break-words">
            可尝试清空关键词、切换为“全部位 / 全部防御 / 全部属性”或点击右上角重置筛选。
          </p>
        </section>
      ) : (
        <section data-testid="items-grid" className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => {
            const keyStats = buildItemKeyStats(item);
            const modPreview = [...item.implicitMods, ...item.explicitMods].slice(0, 3);
            const totalModsCount = item.implicitMods.length + item.explicitMods.length;

            return (
              <button
                key={item.id}
                type="button"
                data-testid={`item-card-${item.id}`}
                onClick={() => openItemDetail(item)}
                className="group flex min-w-0 flex-col justify-between rounded-xl border border-white/10 bg-[#1e1e24] p-4 text-left transition-all hover:border-[#d3bc8e]/60 hover:bg-[#242630] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d3bc8e] space-y-3"
              >
                <div className="min-w-0 w-full space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium",
                        getRarityBadgeStyle(item.rarity)
                      )}
                    >
                      <span aria-hidden className="text-[8px]">
                        ◆
                      </span>
                      {RARITY_ZH_LABELS[item.rarity]}
                    </span>

                    <span className="rounded-full border border-white/10 bg-[#17171c] px-2 py-0.5 text-zinc-300 break-words">
                      {getSlotLabel(item.slot)} ·{" "}
                      {CATEGORY_ZH_LABELS[item.category] ?? item.category}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <h2
                      className={cn(
                        "text-base font-semibold leading-snug break-words group-hover:text-[#e6d2aa]",
                        item.rarity === "unique" ? "text-[#f2b379]" : "text-zinc-100"
                      )}
                    >
                      {item.zhName ? `${item.zhName} (${item.name})` : item.name}
                    </h2>
                    {item.baseType !== item.name || item.subType ? (
                      <p className="mt-0.5 text-xs text-zinc-400 break-words">
                        {item.baseType !== item.name ? `底材：${item.baseType}` : ""}
                        {item.baseType !== item.name && item.subType ? " · " : ""}
                        {item.subType ?? ""}
                      </p>
                    ) : null}
                  </div>

                  {item.defenceTypes.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {item.defenceTypes.map((def) => (
                        <span
                          key={def}
                          className={cn(
                            "rounded-full border px-2 py-0.5 font-medium",
                            getDefenceBadgeStyle(def)
                          )}
                        >
                          {DEFENCE_TYPE_ZH_LABELS[def]}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {keyStats.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {keyStats.slice(0, 4).map((stat) => (
                        <span
                          key={stat.label}
                          className="rounded border border-[#684d2f]/60 bg-[#2b2417]/50 px-2 py-0.5 text-[#e6d2aa] tabular-nums"
                        >
                          {stat.label} {stat.value}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {modPreview.length > 0 ? (
                    <ul className="space-y-1 text-xs text-zinc-300 leading-snug">
                      {modPreview.map((mod, idx) => (
                        <li key={`${item.id}-mod-${idx}`} className="min-w-0 break-words">
                          <span className="text-[#d3bc8e]/80 mr-1.5" aria-hidden>
                            •
                          </span>
                          <span>{mod}</span>
                        </li>
                      ))}
                      {totalModsCount > modPreview.length ? (
                        <li className="text-[11px] text-zinc-500">
                          另有 {totalModsCount - modPreview.length} 条词缀...
                        </li>
                      ) : null}
                    </ul>
                  ) : null}
                </div>

                <div className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px] text-zinc-400">
                  <span className="min-w-0 break-words tabular-nums">{formatReqSummary(item)}</span>
                  <span className="shrink-0 font-medium text-[#d3bc8e] group-hover:text-[#e6d2aa]">
                    查看详情 →
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      )}

      {/* Load More Pagination */}
      {visibleItems.length < filteredItems.length ? (
        <div className="flex justify-center pt-1">
          <Button
            type="button"
            variant="outline"
            data-testid="items-load-more"
            onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
            className="min-h-[42px] px-6"
          >
            加载更多装备（剩余 {filteredItems.length - visibleItems.length} 件）
          </Button>
        </div>
      ) : null}

      {/* Accessible Item Detail Modal */}
      {selectedItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="item-modal-title"
          data-testid="item-detail-modal"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeItemDetail();
            }
          }}
        >
          <div className="w-full sm:max-w-xl max-h-[88vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl codex-ornate-box p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 font-medium",
                      getRarityBadgeStyle(selectedItem.rarity)
                    )}
                  >
                    {RARITY_ZH_LABELS[selectedItem.rarity]}
                  </span>
                  <span className="rounded-full border border-[#684d2f]/80 bg-[#2b2417] px-2.5 py-0.5 text-[#e6d2aa]">
                    {getSlotLabel(selectedItem.slot)} · {getCategoryLabel(selectedItem.category)}
                  </span>
                  {selectedItem.defenceTypes.map((def) => (
                    <span
                      key={def}
                      className={cn(
                        "rounded-full border px-2 py-0.5 font-medium",
                        getDefenceBadgeStyle(def)
                      )}
                    >
                      {DEFENCE_TYPE_ZH_LABELS[def]}
                    </span>
                  ))}
                </div>

                <h2
                  id="item-modal-title"
                  className={cn(
                    "text-xl font-bold break-words",
                    selectedItem.rarity === "unique" ? "text-[#f2b379]" : "text-zinc-50"
                  )}
                >
                  {selectedItem.zhName
                    ? `${selectedItem.zhName} (${selectedItem.name})`
                    : selectedItem.name}
                </h2>
                <p className="text-xs text-zinc-400 break-words">
                  底材类型：{selectedItem.baseType}
                  {selectedItem.subType ? ` · ${selectedItem.subType}` : ""}
                </p>
              </div>

              <button
                type="button"
                data-testid="close-item-modal"
                aria-label="关闭装备详情"
                onClick={closeItemDetail}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#1e1e24] text-zinc-300 hover:border-[#d3bc8e] hover:text-[#e6d2aa]"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>

            {/* Requirements Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
              <div className="rounded-lg border border-white/10 bg-[#111112] p-2.5">
                <span className="block text-zinc-400">需求等级</span>
                <span className="mt-1 block text-base font-bold text-[#e6d2aa] tabular-nums">
                  Lv.{selectedItem.reqLevel}
                </span>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#111112] p-2.5">
                <span className="block text-zinc-400">力量 STR</span>
                <span className="mt-1 block text-base font-bold text-red-300 tabular-nums">
                  {selectedItem.reqStr}
                </span>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#111112] p-2.5">
                <span className="block text-zinc-400">敏捷 DEX</span>
                <span className="mt-1 block text-base font-bold text-emerald-300 tabular-nums">
                  {selectedItem.reqDex}
                </span>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#111112] p-2.5">
                <span className="block text-zinc-400">智慧 INT</span>
                <span className="mt-1 block text-base font-bold text-sky-300 tabular-nums">
                  {selectedItem.reqInt}
                </span>
              </div>
            </div>

            {/* Weapon / Defence / Flask Stats */}
            {buildItemKeyStats(selectedItem).length > 0 ? (
              <div
                data-testid="item-modal-stats"
                className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs"
              >
                {buildItemKeyStats(selectedItem).map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-lg border border-[#684d2f]/60 bg-[#2b2417]/40 p-2.5 min-w-0"
                  >
                    <span className="block text-[11px] text-zinc-400 break-words">
                      {stat.label}
                    </span>
                    <span className="mt-0.5 block font-semibold text-[#e6d2aa] tabular-nums break-words">
                      {stat.value}
                    </span>
                  </div>
                ))}
                {selectedItem.quality !== undefined ? (
                  <div className="rounded-lg border border-white/10 bg-[#1e1e24] p-2.5 min-w-0">
                    <span className="block text-[11px] text-zinc-400">默认品质上限</span>
                    <span className="mt-0.5 block font-semibold text-zinc-200 tabular-nums">
                      +{selectedItem.quality}%
                    </span>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Flask Buffs (if present) */}
            {selectedItem.flaskStats?.buff && selectedItem.flaskStats.buff.length > 0 ? (
              <div className="rounded-lg border border-white/10 bg-[#1e1e24] p-3 text-xs space-y-1">
                <span className="text-zinc-400">增益效果 (Buff)</span>
                <ul className="space-y-1 text-zinc-200">
                  {selectedItem.flaskStats.buff.map((b, idx) => (
                    <li key={`buff-${idx}`} className="min-w-0 break-words">
                      • {b}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Implicit Mods */}
            {selectedItem.implicitMods.length > 0 ? (
              <div className="rounded-lg border border-[#684d2f]/60 bg-[#1e1e24] p-3 text-xs space-y-1.5">
                <span className="font-semibold text-[#d3bc8e]">基底词缀 (Implicit)</span>
                <ul className="space-y-1 text-zinc-100 leading-relaxed">
                  {selectedItem.implicitMods.map((mod, idx) => (
                    <li key={`imp-${idx}`} className="min-w-0 break-words">
                      {mod}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Explicit Mods */}
            {selectedItem.explicitMods.length > 0 ? (
              <div className="rounded-lg border border-white/10 bg-[#1e1e24] p-3 text-xs space-y-1.5">
                <span className="font-semibold text-sky-300">
                  显性词缀 (Explicit · {selectedItem.explicitMods.length})
                </span>
                <ul className="space-y-1.5 text-zinc-200 leading-relaxed">
                  {selectedItem.explicitMods.map((mod, idx) => (
                    <li key={`exp-${idx}`} className="min-w-0 break-words">
                      {mod}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Variants */}
            {selectedItem.variants && selectedItem.variants.length > 0 ? (
              <div className="space-y-1.5 text-xs">
                <span className="text-zinc-400">版本与形态分支 (Variants)</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedItem.variants.map((variant) => (
                    <span
                      key={variant}
                      className="rounded-full border border-[#684d2f]/70 bg-[#2b2417]/70 px-2.5 py-0.5 text-[#e6d2aa] break-words"
                    >
                      {variant}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {/* League / Drop Source / Limited To */}
            {selectedItem.league || selectedItem.dropSource || selectedItem.limitedTo ? (
              <div className="rounded-lg border border-white/10 bg-[#111112] p-3 text-xs text-zinc-300 space-y-1">
                {selectedItem.league ? (
                  <p className="min-w-0 break-words">
                    <span className="text-zinc-500">赛季归属 (League)：</span>
                    <span className="text-[#e6d2aa]">{selectedItem.league}</span>
                  </p>
                ) : null}
                {selectedItem.dropSource ? (
                  <p className="min-w-0 break-words">
                    <span className="text-zinc-500">掉落来源 (Drop Source)：</span>
                    <span>{selectedItem.dropSource}</span>
                  </p>
                ) : null}
                {selectedItem.limitedTo !== undefined ? (
                  <p className="min-w-0 break-words">
                    <span className="text-zinc-500">装备数量上限 (Limited to)：</span>
                    <span className="tabular-nums text-[#f2b379]">{selectedItem.limitedTo}</span>
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* Tags */}
            {selectedItem.tags.length > 0 ? (
              <div className="space-y-1.5 text-xs">
                <span className="text-zinc-400">物品标签 (Tags)</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedItem.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 bg-[#1e1e24] px-2.5 py-0.5 text-zinc-300 break-words"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {/* IDs */}
            <div className="rounded-lg border border-white/10 bg-[#111112] p-3 text-xs text-zinc-400 space-y-1 break-all">
              <p>
                <span className="text-zinc-500">Catalog ID：</span>
                <code className="text-[#d3bc8e]">{selectedItem.id}</code>
              </p>
              {selectedItem.gameId ? (
                <p>
                  <span className="text-zinc-500">Metadata ID：</span>
                  <code className="text-zinc-300">{selectedItem.gameId}</code>
                </p>
              ) : null}
            </div>

            {/* Cross-links */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
              <Link
                href={`/search?q=${encodeURIComponent(selectedItem.name)}`}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs text-zinc-200 hover:border-[#d3bc8e]/60 hover:text-[#e6d2aa]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#d3bc8e]" aria-hidden />
                <span>检索相关天赋与百科</span>
              </Link>
              <Link
                href="/mechanics"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs text-zinc-200 hover:border-[#d3bc8e]/60 hover:text-[#e6d2aa]"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#d3bc8e]" aria-hidden />
                <span>浏览机制百科</span>
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
