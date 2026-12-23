"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Filter, Link2, Search, Shield, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  GEM_TAG_ZH_LABELS,
  GEM_TYPE_ZH_LABELS,
  type SkillCatalog,
  type SkillGemAttribute,
  type SkillGemCategory,
  type SkillGemEntry,
} from "@/domain/skills";
import { cn } from "@/lib/utils";

export interface SkillsDirectoryProps {
  catalog: SkillCatalog;
  initialQuery?: string;
  initialGemId?: string;
  initialCategory?: "all" | SkillGemCategory;
}

const PAGE_SIZE = 36;

const CATEGORY_TABS: Array<{ value: "all" | SkillGemCategory; label: string }> = [
  { value: "all", label: "全部宝石" },
  { value: "active", label: "主动技能" },
  { value: "support", label: "辅助宝石" },
];

const ATTRIBUTE_OPTIONS: Array<{ value: "ALL" | SkillGemAttribute; label: string }> = [
  { value: "ALL", label: "全部属性" },
  { value: "STR", label: "力量 STR" },
  { value: "DEX", label: "敏捷 DEX" },
  { value: "INT", label: "智慧 INT" },
  { value: "NONE", label: "通用" },
];

function getAttrBadgeStyle(attr: SkillGemAttribute): string {
  switch (attr) {
    case "STR":
      return "border-red-500/40 bg-red-500/15 text-red-300";
    case "DEX":
      return "border-emerald-500/40 bg-emerald-500/15 text-emerald-300";
    case "INT":
      return "border-sky-500/40 bg-sky-500/15 text-sky-300";
    default:
      return "border-[var(--ds-gold-border)] bg-[var(--ds-gold-dark)]/60 text-[var(--ds-gold-bright)]";
  }
}

function getAttrLabel(attr: SkillGemAttribute): string {
  switch (attr) {
    case "STR":
      return "力量 STR";
    case "DEX":
      return "敏捷 DEX";
    case "INT":
      return "智慧 INT";
    default:
      return "通用";
  }
}

function buildGemCombatStats(gem: SkillGemEntry): Array<{ label: string; value: string }> {
  const items: Array<{ label: string; value: string }> = [];
  if (gem.castTime !== undefined) items.push({ label: "施法时间", value: `${gem.castTime}s` });
  if (gem.critChance !== undefined) items.push({ label: "基础暴击", value: `${gem.critChance}%` });
  if (gem.costManaRange) items.push({ label: "魔力消耗", value: gem.costManaRange });
  if (gem.spiritReservation !== undefined) {
    items.push({ label: "精魂保留", value: `${gem.spiritReservation}` });
  }
  if (gem.cooldown !== undefined) items.push({ label: "冷却时间", value: `${gem.cooldown}s` });
  if (gem.manaMultiplier !== undefined) {
    const sign = gem.manaMultiplier > 0 ? "+" : "";
    items.push({ label: "消耗修正", value: `${sign}${gem.manaMultiplier}%` });
  }
  return items;
}

/** Vaal Codex Dark-Gold interactive PoE2 1.0.0 Skills & Support Gems Directory. */
export function SkillsDirectory({
  catalog,
  initialQuery = "",
  initialGemId = "",
  initialCategory = "all",
}: SkillsDirectoryProps) {
  const [category, setCategory] = useState<"all" | SkillGemCategory>(initialCategory);
  const [attribute, setAttribute] = useState<"ALL" | SkillGemAttribute>("ALL");
  const [gemTypeFilter, setGemTypeFilter] = useState<string>("all");
  const [query, setQuery] = useState(initialQuery);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [selectedGem, setSelectedGem] = useState<SkillGemEntry | null>(() => {
    if (!initialGemId) return null;
    const normalized = initialGemId.trim().toLowerCase();
    return (
      catalog.gems.find(
        (g) => g.id.toLowerCase() === normalized || g.variantId.toLowerCase() === normalized
      ) ?? null
    );
  });

  useEffect(() => {
    if (!selectedGem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedGem(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedGem]);

  const topGemTypes = useMemo(() => {
    const counts = new Map<string, number>();
    for (const gem of catalog.gems) {
      counts.set(gem.gemType, (counts.get(gem.gemType) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
      .slice(0, 12)
      .map(([type, count]) => ({
        value: type,
        label: GEM_TYPE_ZH_LABELS[type] ?? type,
        count,
      }));
  }, [catalog.gems]);

  const categoryCounts = useMemo(() => {
    let active = 0;
    let support = 0;
    for (const gem of catalog.gems) {
      if (gem.category === "active") active++;
      else support++;
    }
    return { all: catalog.gems.length, active, support };
  }, [catalog.gems]);

  const filteredGems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.gems.filter((gem) => {
      if (category !== "all" && gem.category !== category) return false;
      if (attribute !== "ALL" && gem.primaryAttribute !== attribute) return false;
      if (gemTypeFilter !== "all" && gem.gemType !== gemTypeFilter) return false;
      if (!q) return true;

      const haystack = [
        gem.name,
        gem.zhName ?? "",
        gem.id,
        gem.gemType,
        GEM_TYPE_ZH_LABELS[gem.gemType] ?? "",
        gem.gemFamily ?? "",
        gem.tagString,
        ...gem.tags,
        ...gem.tags.map((t) => GEM_TAG_ZH_LABELS[t] ?? ""),
        gem.weaponRequirements ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [attribute, catalog.gems, category, gemTypeFilter, query]);

  const visibleGems = useMemo(
    () => filteredGems.slice(0, visibleLimit),
    [filteredGems, visibleLimit]
  );

  const openGemDetail = (gem: SkillGemEntry) => {
    setSelectedGem(gem);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("gem", gem.id);
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    }
  };

  const closeGemDetail = () => {
    setSelectedGem(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("gem");
      const next = url.searchParams.toString();
      window.history.replaceState(null, "", next ? `${url.pathname}?${next}` : url.pathname);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter & Search Bar */}
      <section className="rounded-[var(--ds-radius-md)] border border-[var(--ds-gold-border)]/70 bg-[var(--ds-bg-panel)] p-4 sm:p-5 space-y-4 shadow-[var(--ds-shadow-panel)]">
        {/* Category tabs + search input */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
            role="tablist"
            aria-label="按技能与辅助分类筛选"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.value;
              const count = categoryCounts[tab.value];
              return (
                <Button
                  key={tab.value}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "outline"}
                  data-testid={`skill-cat-${tab.value}`}
                  onClick={() => {
                    setCategory(tab.value);
                    setVisibleLimit(PAGE_SIZE);
                  }}
                  className="shrink-0 min-h-[40px] sm:min-h-[36px] rounded-[var(--ds-radius-sm)]"
                >
                  <span>{tab.label}</span>
                  <span className="text-[11px] opacity-80 tabular-nums">({count})</span>
                </Button>
              );
            })}
          </div>

          <div className="relative flex-1 min-w-0 lg:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ds-gold-primary)]/80"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              data-testid="skills-search-input"
              aria-label="筛选技能与辅助宝石"
              placeholder="搜索宝石中英文名、标签、武器类型（如 Ice Nova / 冰霜新星 / 辅助）..."
              className="min-h-[44px] w-full rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-input)] py-2.5 pl-9 pr-9 text-sm text-[var(--ds-text-primary)] placeholder:text-[var(--ds-text-muted)] focus:border-[var(--ds-gold-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ds-gold-primary)]"
            />
            {query ? (
              <button
                type="button"
                aria-label="清空技能搜索"
                onClick={() => {
                  setQuery("");
                  setVisibleLimit(PAGE_SIZE);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-[var(--ds-radius-xs)] text-[var(--ds-text-muted)] hover:text-[var(--ds-text-primary)]"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            ) : null}
          </div>
        </div>

        {/* Attribute filter strip */}
        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <span className="inline-flex shrink-0 items-center gap-1 text-xs text-[var(--ds-text-muted)]">
            <Shield className="h-3.5 w-3.5 text-[var(--ds-gold-primary)]" aria-hidden />
            <span>属性：</span>
          </span>
          {ATTRIBUTE_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              type="button"
              size="sm"
              variant={attribute === opt.value ? "default" : "outline"}
              data-testid={`skill-attr-${opt.value}`}
              onClick={() => {
                setAttribute(opt.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              className="shrink-0 min-h-[36px] rounded-[var(--ds-radius-sm)]"
            >
              {opt.label}
            </Button>
          ))}
        </div>

        {/* Gem type chips */}
        <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-[var(--ds-border-subtle)] pt-3 pb-1 text-xs sm:flex-wrap sm:overflow-visible sm:pb-0">
          <span className="inline-flex shrink-0 items-center gap-1 text-[var(--ds-text-muted)]">
            <Filter className="h-3.5 w-3.5 text-[var(--ds-gold-primary)]" aria-hidden />
            <span>类型：</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setGemTypeFilter("all");
              setVisibleLimit(PAGE_SIZE);
            }}
            className={cn(
              "inline-flex min-h-[34px] shrink-0 items-center rounded-[var(--ds-radius-sm)] border px-3 py-1 transition-colors",
              gemTypeFilter === "all"
                ? "border-[var(--ds-gold-primary)] bg-[var(--ds-gold-dark)]/75 text-[var(--ds-gold-bright)]"
                : "border-[var(--ds-border-default)] bg-[var(--ds-bg-card)] text-[var(--ds-text-secondary)] hover:border-[var(--ds-gold-border)] hover:text-[var(--ds-gold-bright)]"
            )}
          >
            全部类型
          </button>
          {topGemTypes.map((gt) => (
            <button
              key={gt.value}
              type="button"
              onClick={() => {
                setGemTypeFilter(gt.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              className={cn(
                "inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-[var(--ds-radius-sm)] border px-3 py-1 transition-colors",
                gemTypeFilter === gt.value
                  ? "border-[var(--ds-gold-primary)] bg-[var(--ds-gold-dark)]/75 text-[var(--ds-gold-bright)]"
                  : "border-[var(--ds-border-default)] bg-[var(--ds-bg-card)] text-[var(--ds-text-secondary)] hover:border-[var(--ds-gold-border)] hover:text-[var(--ds-gold-bright)]"
              )}
            >
              <span>{gt.label}</span>
              <span className="text-[10px] text-[var(--ds-text-muted)] tabular-nums">
                ({gt.count})
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Result Count Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ds-text-muted)]">
        <span data-testid="skills-result-count" className="tabular-nums">
          共筛选出 {filteredGems.length} / {catalog.gems.length} 颗宝石（当前展示{" "}
          {visibleGems.length} 颗）
        </span>
        {category !== "all" || attribute !== "ALL" || gemTypeFilter !== "all" || query ? (
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setAttribute("ALL");
              setGemTypeFilter("all");
              setQuery("");
              setVisibleLimit(PAGE_SIZE);
            }}
            className="text-[var(--ds-gold-primary)] hover:text-[var(--ds-gold-bright)] underline underline-offset-4"
          >
            重置全部筛选
          </button>
        ) : null}
      </div>

      {/* Gem Cards Grid */}
      {visibleGems.length === 0 ? (
        <section className="rounded-[var(--ds-radius-md)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] p-6 text-center space-y-2 shadow-[var(--ds-shadow-panel)]">
          <p className="text-sm text-[var(--ds-text-primary)]">
            当前筛选条件下暂无匹配的技能或辅助宝石。
          </p>
          <p className="text-xs text-[var(--ds-text-muted)]">
            可尝试清空搜索词或切换为“全部宝石 / 全部属性”。
          </p>
        </section>
      ) : (
        <section data-testid="skills-grid" className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleGems.map((gem) => {
            const gemTypeZh = GEM_TYPE_ZH_LABELS[gem.gemType] ?? gem.gemType;
            const isSupport = gem.category === "support";
            const combatStats = buildGemCombatStats(gem);
            return (
              <button
                key={gem.id}
                type="button"
                data-testid={`skill-card-${gem.id}`}
                onClick={() => openGemDetail(gem)}
                className="group flex min-w-0 flex-col justify-between rounded-[var(--ds-radius-md)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-card)] p-4 text-left shadow-[var(--ds-shadow-card)] transition-all hover:border-[var(--ds-gold-primary)] hover:bg-[var(--ds-bg-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-gold-primary)] space-y-3"
              >
                <div className="min-w-0 space-y-2.5 w-full">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-[var(--ds-radius-badge)] border px-2 py-0.5 font-medium",
                        isSupport
                          ? "border-violet-500/40 bg-violet-500/15 text-violet-300"
                          : "border-[var(--ds-gold-border)] bg-[var(--ds-gold-dark)]/60 text-[var(--ds-gold-bright)]"
                      )}
                    >
                      <span aria-hidden className="text-[8px]">
                        ◆
                      </span>
                      {isSupport ? "辅助" : "主动"} · {gemTypeZh}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "rounded-[var(--ds-radius-badge)] border px-2 py-0.5 font-medium",
                          getAttrBadgeStyle(gem.primaryAttribute)
                        )}
                      >
                        {getAttrLabel(gem.primaryAttribute)}
                      </span>
                      <span className="rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-base)] px-1.5 py-0.5 text-[var(--ds-text-secondary)] tabular-nums">
                        T{gem.tier}
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <h2 className="font-[family-name:var(--ds-font-display)] text-base font-semibold leading-snug text-[var(--ds-text-primary)] break-words group-hover:text-[var(--ds-gold-bright)]">
                      {gem.zhName ? `${gem.zhName} (${gem.name})` : gem.name}
                    </h2>
                    {gem.gemFamily && gem.gemFamily !== gem.name ? (
                      <p className="mt-0.5 text-xs text-[var(--ds-text-muted)] break-words">
                        宝石系列：{gem.gemFamily}
                      </p>
                    ) : null}
                  </div>

                  {gem.description ? (
                    <p className="text-xs text-[var(--ds-text-secondary)] leading-relaxed line-clamp-2 break-words">
                      {gem.description}
                    </p>
                  ) : null}

                  {combatStats.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {combatStats.slice(0, 3).map((stat) => (
                        <span
                          key={stat.label}
                          className="rounded-[var(--ds-radius-xs)] border border-[var(--ds-gold-border)]/70 bg-[var(--ds-gold-dark)]/45 px-2 py-0.5 text-[var(--ds-gold-bright)] tabular-nums"
                        >
                          {stat.label} {stat.value}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {gem.tags.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {gem.tags.slice(0, 5).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] px-2 py-0.5 text-[11px] text-[var(--ds-text-secondary)]"
                        >
                          {GEM_TAG_ZH_LABELS[tag] ? `${GEM_TAG_ZH_LABELS[tag]} (${tag})` : tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-[var(--ds-border-subtle)] pt-2.5 text-[11px] text-[var(--ds-text-muted)]">
                  <span className="min-w-0 truncate">
                    {gem.weaponRequirements
                      ? `武器：${gem.weaponRequirements}`
                      : `最高天然等级 Lv.${gem.naturalMaxLevel}`}
                  </span>
                  <span className="shrink-0 font-medium text-[var(--ds-gold-primary)] group-hover:text-[var(--ds-gold-bright)]">
                    查看详情 →
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      )}

      {/* Load More Pagination */}
      {visibleGems.length < filteredGems.length ? (
        <div className="flex justify-center pt-1">
          <Button
            type="button"
            variant="outline"
            data-testid="skills-load-more"
            onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
            className="min-h-[42px] rounded-[var(--ds-radius-sm)] px-6"
          >
            加载更多宝石（剩余 {filteredGems.length - visibleGems.length} 颗）
          </Button>
        </div>
      ) : null}

      {/* Gem Detail Modal */}
      {selectedGem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="skill-modal-title"
          data-testid="skill-detail-modal"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeGemDetail();
            }
          }}
        >
          <div className="w-full sm:max-w-lg max-h-[88vh] overflow-y-auto rounded-t-[var(--ds-radius-md)] sm:rounded-[var(--ds-radius-md)] codex-ornate-box p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--ds-border-subtle)] pb-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="rounded-[var(--ds-radius-badge)] border border-[var(--ds-gold-border)] bg-[var(--ds-gold-dark)]/60 px-2.5 py-0.5 text-[var(--ds-gold-bright)]">
                    {selectedGem.category === "support" ? "辅助宝石" : "主动技能"} ·{" "}
                    {GEM_TYPE_ZH_LABELS[selectedGem.gemType] ?? selectedGem.gemType}
                  </span>
                  <span
                    className={cn(
                      "rounded-[var(--ds-radius-badge)] border px-2.5 py-0.5 font-medium",
                      getAttrBadgeStyle(selectedGem.primaryAttribute)
                    )}
                  >
                    {getAttrLabel(selectedGem.primaryAttribute)}
                  </span>
                </div>
                <h2
                  id="skill-modal-title"
                  className="font-[family-name:var(--ds-font-display)] text-xl font-bold text-[var(--ds-gold-bright)] break-words"
                >
                  {selectedGem.zhName
                    ? `${selectedGem.zhName} (${selectedGem.name})`
                    : selectedGem.name}
                </h2>
              </div>

              <button
                type="button"
                data-testid="close-skill-modal"
                aria-label="关闭宝石详情"
                onClick={closeGemDetail}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-card)] text-[var(--ds-text-secondary)] hover:border-[var(--ds-gold-primary)] hover:text-[var(--ds-gold-bright)]"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
              <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-base)] p-2.5">
                <span className="block text-[var(--ds-text-muted)]">等阶 Tier</span>
                <span className="mt-1 block text-base font-bold text-[var(--ds-gold-bright)] tabular-nums">
                  {selectedGem.tier}
                </span>
              </div>
              <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-base)] p-2.5">
                <span className="block text-[var(--ds-text-muted)]">最高等级</span>
                <span className="mt-1 block text-base font-bold text-[var(--ds-text-primary)] tabular-nums">
                  Lv.{selectedGem.naturalMaxLevel}
                </span>
              </div>
              <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-base)] p-2.5">
                <span className="block text-[var(--ds-text-muted)]">需求占比</span>
                <span className="mt-1 block text-xs font-semibold text-[var(--ds-text-secondary)] tabular-nums">
                  {selectedGem.reqStr}/{selectedGem.reqDex}/{selectedGem.reqInt}
                </span>
              </div>
            </div>

            {selectedGem.description ? (
              <blockquote className="rounded-[var(--ds-radius-sm)] border-l-2 border-[var(--ds-gold-primary)] bg-[var(--ds-bg-card)] p-3 text-xs leading-relaxed text-[var(--ds-text-primary)] break-words">
                {selectedGem.description}
              </blockquote>
            ) : null}

            {buildGemCombatStats(selectedGem).length > 0 ? (
              <div
                data-testid="skill-combat-stats"
                className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs"
              >
                {buildGemCombatStats(selectedGem).map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)]/70 bg-[var(--ds-gold-dark)]/40 p-2.5"
                  >
                    <span className="block text-[11px] text-[var(--ds-text-muted)]">
                      {stat.label}
                    </span>
                    <span className="mt-0.5 block font-semibold text-[var(--ds-gold-bright)] tabular-nums">
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            {selectedGem.weaponRequirements ? (
              <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3 text-xs space-y-1">
                <span className="text-[var(--ds-text-muted)]">武器限制</span>
                <p className="font-medium text-[var(--ds-text-primary)] break-words">
                  {selectedGem.weaponRequirements}
                </p>
              </div>
            ) : null}

            {selectedGem.tags.length > 0 ? (
              <div className="space-y-1.5 text-xs">
                <span className="text-[var(--ds-text-muted)]">技能标签</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedGem.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-2.5 py-1 text-[var(--ds-text-secondary)]"
                    >
                      {GEM_TAG_ZH_LABELS[tag] ? `${GEM_TAG_ZH_LABELS[tag]} (${tag})` : tag}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-base)] p-3 text-xs text-[var(--ds-text-muted)] space-y-1 break-all">
              <p>
                <span className="text-[var(--ds-text-muted)]">Effect ID：</span>
                <code className="text-[var(--ds-gold-primary)]">{selectedGem.grantedEffectId}</code>
              </p>
              <p>
                <span className="text-[var(--ds-text-muted)]">Game ID：</span>
                <code className="text-[var(--ds-text-secondary)]">{selectedGem.gameId}</code>
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ds-border-subtle)] pt-3">
              {selectedGem.category === "active" ? (
                <Link
                  href={`/passive-tree?links=${encodeURIComponent(selectedGem.id)}`}
                  data-testid="send-gem-to-planner"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--ds-radius-sm)] bg-[var(--ds-gold-primary)] px-4 py-2 text-xs font-semibold text-[var(--ds-bg-base)] hover:bg-[var(--ds-gold-bright)]"
                >
                  <Link2 className="h-3.5 w-3.5" aria-hidden />
                  <span>带入规划器连线</span>
                </Link>
              ) : null}
              <Link
                href={`/search?q=${encodeURIComponent(selectedGem.name)}`}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-card)] px-3 py-2 text-xs text-[var(--ds-text-primary)] hover:border-[var(--ds-gold-primary)] hover:text-[var(--ds-gold-bright)]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[var(--ds-gold-primary)]" aria-hidden />
                <span>检索相关天赋与百科</span>
              </Link>
              <Link
                href="/mechanics"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-card)] px-3 py-2 text-xs text-[var(--ds-text-primary)] hover:border-[var(--ds-gold-primary)] hover:text-[var(--ds-gold-bright)]"
              >
                <BookOpen className="h-3.5 w-3.5 text-[var(--ds-gold-primary)]" aria-hidden />
                <span>浏览机制百科</span>
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
