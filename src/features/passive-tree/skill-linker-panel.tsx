"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Link2,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  evaluateBuildSkillLinks,
  GEM_TAG_ZH_LABELS,
  GEM_TYPE_ZH_LABELS,
  MAX_SKILL_LINK_GROUPS,
  MAX_SUPPORTS_PER_LINK,
  rankSupportsForActiveSkill,
  type SkillCatalog,
  type SkillGemAttribute,
  type SkillGemEntry,
  type SkillLinkGroup,
  type SupportCompatibilityTier,
} from "@/domain/skills";
import { cn } from "@/lib/utils";

export interface SkillLinkerPanelProps {
  skillLinks: SkillLinkGroup[];
  onChange: (next: SkillLinkGroup[]) => void;
  catalog: SkillCatalog | null;
  loading: boolean;
  error: string | null;
}

const STARTER_ACTIVE_IDS = ["arc", "spark", "lightning-arrow", "herald-of-ice"] as const;

function formatGemName(gem: SkillGemEntry): string {
  return gem.zhName ? `${gem.zhName} (${gem.name})` : gem.name;
}

function getAttrDotClass(attr: SkillGemAttribute): string {
  switch (attr) {
    case "STR":
      return "bg-red-400";
    case "DEX":
      return "bg-emerald-400";
    case "INT":
      return "bg-sky-400";
    default:
      return "bg-[#d3bc8e]";
  }
}

function getTierBadge(tier: SupportCompatibilityTier): { label: string; className: string } {
  switch (tier) {
    case "matched":
      return {
        label: "标签匹配",
        className: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
      };
    case "universal":
      return {
        label: "通用",
        className: "border-sky-500/40 bg-sky-500/15 text-sky-300",
      };
    default:
      return {
        label: "需核对",
        className: "border-amber-500/40 bg-amber-500/15 text-amber-200",
      };
  }
}

/** Interactive BD Skill Linker Panel integrated into the Passive Tree Planner. */
export function SkillLinkerPanel({
  skillLinks,
  onChange,
  catalog,
  loading,
  error,
}: SkillLinkerPanelProps) {
  const nextGroupSeqRef = useRef(1);
  const [activeQuery, setActiveQuery] = useState("");
  const [expandedGroupIndex, setExpandedGroupIndex] = useState<number | null>(null);
  const [supportQueries, setSupportQueries] = useState<Record<number, string>>({});
  const [compatibleOnlyByGroup, setCompatibleOnlyByGroup] = useState<Record<number, boolean>>({});

  const gemById = useMemo(() => {
    const map = new Map<string, SkillGemEntry>();
    if (!catalog) return map;
    for (const gem of catalog.gems) {
      map.set(gem.id, gem);
    }
    return map;
  }, [catalog]);

  const activeGems = useMemo(
    () => (catalog ? catalog.gems.filter((gem) => gem.category === "active") : []),
    [catalog]
  );

  const starterActives = useMemo(
    () =>
      STARTER_ACTIVE_IDS.map((id) => gemById.get(id)).filter(
        (gem): gem is SkillGemEntry => gem !== undefined && gem.category === "active"
      ),
    [gemById]
  );

  const activeSearchResults = useMemo(() => {
    const q = activeQuery.trim().toLowerCase();
    if (!q || activeGems.length === 0) return [];
    const hits: SkillGemEntry[] = [];
    for (const gem of activeGems) {
      const haystack = [
        gem.name,
        gem.zhName ?? "",
        gem.id,
        gem.gemType,
        GEM_TYPE_ZH_LABELS[gem.gemType] ?? "",
        gem.tagString,
        ...gem.tags.map((t) => GEM_TAG_ZH_LABELS[t] ?? ""),
      ]
        .join(" ")
        .toLowerCase();
      if (haystack.includes(q)) {
        hits.push(gem);
        if (hits.length >= 8) break;
      }
    }
    return hits;
  }, [activeGems, activeQuery]);

  const summary = useMemo(
    () => evaluateBuildSkillLinks(skillLinks, gemById),
    [skillLinks, gemById]
  );

  const handleAddActiveGem = (activeGemId: string) => {
    if (skillLinks.length >= MAX_SKILL_LINK_GROUPS) return;
    const nextIndex = skillLinks.length;
    const seq = nextGroupSeqRef.current;
    nextGroupSeqRef.current += 1;
    const nextGroup: SkillLinkGroup = {
      id: `link-${seq}-${nextIndex + 1}`,
      activeGemId,
      supportGemIds: [],
    };
    onChange([...skillLinks, nextGroup]);
    setActiveQuery("");
    setExpandedGroupIndex(nextIndex);
  };

  const handleRemoveGroup = (index: number) => {
    const next = skillLinks.filter((_, idx) => idx !== index);
    onChange(next);
    if (expandedGroupIndex === index) {
      setExpandedGroupIndex(null);
    } else if (expandedGroupIndex !== null && expandedGroupIndex > index) {
      setExpandedGroupIndex(expandedGroupIndex - 1);
    }
  };

  const handleAddSupport = (groupIndex: number, supportGemId: string) => {
    const target = skillLinks[groupIndex];
    if (!target) return;
    if (
      target.supportGemIds.length >= MAX_SUPPORTS_PER_LINK ||
      target.supportGemIds.includes(supportGemId)
    ) {
      return;
    }
    const next = skillLinks.map((group, idx) =>
      idx === groupIndex
        ? { ...group, supportGemIds: [...group.supportGemIds, supportGemId] }
        : group
    );
    onChange(next);
  };

  const handleRemoveSupport = (groupIndex: number, supportGemId: string) => {
    const next = skillLinks.map((group, idx) =>
      idx === groupIndex
        ? { ...group, supportGemIds: group.supportGemIds.filter((id) => id !== supportGemId) }
        : group
    );
    onChange(next);
  };

  return (
    <section
      data-testid="skill-linker-panel"
      className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
          <Link2 className="h-4 w-4 text-amber-400 shrink-0" aria-hidden />
          <span>
            BD 技能连线器（{skillLinks.length}/{MAX_SKILL_LINK_GROUPS}）
          </span>
        </h2>

        <span
          data-testid="total-spirit-reservation"
          className="rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-medium text-sky-200 tabular-nums"
        >
          总精魂保留：{summary.totalSpiritReservation}
        </span>
      </div>

      <p className="text-[11px] leading-relaxed text-zinc-400">
        按官方 PoE2 1.0.0 技能标签推荐可用辅助，并基于 PoB 消耗倍率估算魔力与精魂总占用。
      </p>

      {error ? (
        <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          技能数据加载失败：{error}
        </p>
      ) : null}

      {loading && !catalog ? (
        <p className="text-xs text-zinc-400">正在加载 1,248 颗 PoE2 技能与辅助数据...</p>
      ) : null}

      {summary.duplicateSupportWarnings.length > 0 ? (
        <div
          data-testid="duplicate-support-warnings"
          className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200 space-y-1"
        >
          <p className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden />
            <span>同家族 / 重复辅助提醒</span>
          </p>
          {summary.duplicateSupportWarnings.map((warn) => (
            <p key={warn.key} className="min-w-0 break-words text-amber-100/90">
              {warn.label} 同时连入第 {warn.groupIndexes.map((idx) => idx + 1).join("、")}{" "}
              组（部分版本规则限制同家族辅助复用，请核对说明）。
            </p>
          ))}
        </div>
      ) : null}

      {/* Add active skill group */}
      <div className="space-y-2">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-500"
            aria-hidden
          />
          <input
            type="text"
            value={activeQuery}
            onChange={(e) => setActiveQuery(e.target.value)}
            disabled={!catalog || skillLinks.length >= MAX_SKILL_LINK_GROUPS}
            placeholder={
              skillLinks.length >= MAX_SKILL_LINK_GROUPS
                ? `已达上限 ${MAX_SKILL_LINK_GROUPS} 组技能连线`
                : "搜索并添加主动技能（如 Arc / 电弧 / 火球 / 寒冰之捷）..."
            }
            data-testid="add-skill-link-search"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 py-1.5 pl-8 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400 disabled:opacity-60"
          />
        </div>

        {activeSearchResults.length > 0 ? (
          <div className="max-h-48 overflow-y-auto rounded-lg border border-zinc-800 bg-zinc-950 divide-y divide-zinc-800/80">
            {activeSearchResults.map((gem) => (
              <button
                key={gem.id}
                type="button"
                data-testid={`add-active-gem-${gem.id}`}
                onClick={() => handleAddActiveGem(gem.id)}
                className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-xs hover:bg-zinc-900"
              >
                <span className="min-w-0 flex-1 break-words text-zinc-100">
                  <span
                    className={cn(
                      "mr-1.5 inline-block h-2 w-2 rounded-full",
                      getAttrDotClass(gem.primaryAttribute)
                    )}
                  />
                  {formatGemName(gem)}
                </span>
                <span className="shrink-0 rounded border border-zinc-700 px-1.5 py-0.5 text-[10px] text-zinc-400">
                  {GEM_TYPE_ZH_LABELS[gem.gemType] ?? gem.gemType}
                </span>
              </button>
            ))}
          </div>
        ) : null}

        {!activeQuery.trim() &&
        starterActives.length > 0 &&
        skillLinks.length < MAX_SKILL_LINK_GROUPS ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-zinc-400">热门快选：</span>
            {starterActives.map((gem) => (
              <button
                key={gem.id}
                type="button"
                data-testid={`add-active-gem-${gem.id}`}
                onClick={() => handleAddActiveGem(gem.id)}
                className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-zinc-700 bg-zinc-950 px-2.5 py-0.5 text-[11px] text-zinc-200 hover:border-amber-500/60 hover:text-amber-300"
              >
                <Plus className="h-3 w-3 text-amber-400" aria-hidden />
                <span>{gem.zhName ? `${gem.zhName} (${gem.name})` : gem.name}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Configured skill link groups */}
      {summary.groups.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-950/60 p-3 text-xs text-zinc-400">
          {skillLinks.length > 0 && !catalog
            ? "正在解析 URL / 方案中的技能连线..."
            : "尚未添加技能连线；点击上方热门技能或搜索主动技能即可配置 5 孔辅助。"}
        </div>
      ) : (
        <div className="space-y-3">
          {summary.groups.map((group, groupIdx) => {
            const isPickerOpen = expandedGroupIndex === groupIdx;
            const compatibleOnly = compatibleOnlyByGroup[groupIdx] ?? true;
            const supQuery = supportQueries[groupIdx] ?? "";
            const excludeSet = new Set(group.supports.map((s) => s.gem.id));
            const candidateSupports =
              isPickerOpen && catalog
                ? rankSupportsForActiveSkill(group.activeGem, catalog.gems, {
                    query: supQuery,
                    compatibleOnly,
                    excludeIds: excludeSet,
                    limit: 12,
                  })
                : [];

            return (
              <article
                key={group.id}
                data-testid={`skill-link-group-${groupIdx}`}
                className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          "inline-block h-2 w-2 rounded-full shrink-0",
                          getAttrDotClass(group.activeGem.primaryAttribute)
                        )}
                      />
                      <h3 className="text-xs font-semibold text-zinc-100 break-words">
                        {formatGemName(group.activeGem)}
                      </h3>
                      <span className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 text-[10px] text-zinc-300">
                        {GEM_TYPE_ZH_LABELS[group.activeGem.gemType] ?? group.activeGem.gemType}
                      </span>
                    </div>

                    {group.notDirectlySupportable ? (
                      <p className="text-[11px] text-amber-300">
                        提示：该技能说明标注不可直接被辅助宝石连接。
                      </p>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    aria-label={`移除技能组 ${group.activeGem.name}`}
                    data-testid={`remove-skill-link-${groupIdx}`}
                    onClick={() => handleRemoveGroup(groupIdx)}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-zinc-800 text-zinc-400 hover:border-red-500/40 hover:text-red-300"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </div>

                {/* Group metrics */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span
                    data-testid={`skill-link-mult-${groupIdx}`}
                    className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-amber-300 tabular-nums"
                  >
                    消耗倍率：{group.costMultiplierPct}%
                    {group.costDeltaPct !== 0
                      ? ` (${group.costDeltaPct > 0 ? "+" : ""}${group.costDeltaPct}%)`
                      : ""}
                  </span>
                  {group.estimatedManaRange ? (
                    <span
                      data-testid={`skill-link-mana-${groupIdx}`}
                      title="按当前辅助综合消耗倍率四舍五入估算"
                      className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-zinc-200 tabular-nums"
                    >
                      估算魔力：{group.estimatedManaRange.label}
                    </span>
                  ) : null}
                  {group.spiritReservation > 0 ? (
                    <span
                      data-testid={`skill-link-spirit-${groupIdx}`}
                      className="rounded border border-sky-500/40 bg-sky-500/15 px-2 py-0.5 text-sky-200 tabular-nums"
                    >
                      精魂保留：{group.spiritReservation}
                    </span>
                  ) : null}
                </div>

                {/* Socketed supports */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
                    <span>
                      辅助槽位（{group.supports.length}/{MAX_SUPPORTS_PER_LINK}）
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      data-testid={`toggle-support-picker-${groupIdx}`}
                      onClick={() => setExpandedGroupIndex(isPickerOpen ? null : groupIdx)}
                      className="h-7 px-2 text-[11px]"
                    >
                      {isPickerOpen ? (
                        <>
                          <ChevronUp className="h-3 w-3" aria-hidden />
                          <span>收起辅助选择</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3 w-3" aria-hidden />
                          <span>配置辅助</span>
                        </>
                      )}
                    </Button>
                  </div>

                  {group.supports.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {group.supports.map((sup) => (
                        <span
                          key={sup.gem.id}
                          className="inline-flex max-w-full items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-100"
                        >
                          <span
                            className={cn(
                              "h-2 w-2 rounded-full shrink-0",
                              getAttrDotClass(sup.gem.primaryAttribute)
                            )}
                          />
                          <span className="min-w-0 break-words">{formatGemName(sup.gem)}</span>
                          {sup.gem.manaMultiplier !== undefined && sup.gem.manaMultiplier !== 0 ? (
                            <span className="shrink-0 text-amber-300 tabular-nums">
                              {sup.gem.manaMultiplier > 0 ? "+" : ""}
                              {sup.gem.manaMultiplier}%
                            </span>
                          ) : null}
                          {sup.gem.spiritReservation !== undefined &&
                          sup.gem.spiritReservation > 0 ? (
                            <span className="shrink-0 text-sky-300 tabular-nums">
                              +{sup.gem.spiritReservation}精魂
                            </span>
                          ) : null}
                          {sup.tier === "other" ? (
                            <span className="shrink-0 rounded bg-amber-500/20 px-1 text-[10px] text-amber-200">
                              需核对
                            </span>
                          ) : null}
                          <button
                            type="button"
                            aria-label={`移除辅助 ${sup.gem.name}`}
                            data-testid={`remove-support-${groupIdx}-${sup.gem.id}`}
                            onClick={() => handleRemoveSupport(groupIdx, sup.gem.id)}
                            className="ml-0.5 text-zinc-400 hover:text-red-300"
                          >
                            <X className="h-3 w-3" aria-hidden />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                {/* Support picker drawer */}
                {isPickerOpen ? (
                  <div
                    data-testid={`support-picker-${groupIdx}`}
                    className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-2.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <input
                        type="text"
                        value={supQuery}
                        onChange={(e) =>
                          setSupportQueries((prev) => ({
                            ...prev,
                            [groupIdx]: e.target.value,
                          }))
                        }
                        placeholder="搜索辅助宝石（支持中英文/标签）..."
                        data-testid={`support-search-${groupIdx}`}
                        className="min-w-[140px] flex-1 rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-zinc-300">
                        <input
                          type="checkbox"
                          checked={compatibleOnly}
                          onChange={(e) =>
                            setCompatibleOnlyByGroup((prev) => ({
                              ...prev,
                              [groupIdx]: e.target.checked,
                            }))
                          }
                          data-testid={`compatible-only-toggle-${groupIdx}`}
                          className="accent-amber-400"
                        />
                        <span>仅显示推荐/兼容辅助</span>
                      </label>
                    </div>

                    {candidateSupports.length === 0 ? (
                      <p className="text-[11px] text-zinc-400">
                        未找到匹配辅助；可取消勾选「仅显示推荐/兼容辅助」查看全量辅助。
                      </p>
                    ) : (
                      <div className="max-h-52 overflow-y-auto space-y-1.5 pr-0.5">
                        {candidateSupports.map((item) => {
                          const badge = getTierBadge(item.tier);
                          const isFull = group.supports.length >= MAX_SUPPORTS_PER_LINK;
                          return (
                            <div
                              key={item.gem.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs"
                            >
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span
                                    className={cn(
                                      "h-2 w-2 rounded-full shrink-0",
                                      getAttrDotClass(item.gem.primaryAttribute)
                                    )}
                                  />
                                  <span className="font-medium text-zinc-100 break-words">
                                    {formatGemName(item.gem)}
                                  </span>
                                  <span
                                    className={cn(
                                      "rounded border px-1.5 py-0.5 text-[10px]",
                                      badge.className
                                    )}
                                  >
                                    {badge.label}
                                  </span>
                                  {item.gem.manaMultiplier !== undefined &&
                                  item.gem.manaMultiplier !== 0 ? (
                                    <span className="text-[10px] text-amber-300 tabular-nums">
                                      消耗 {item.gem.manaMultiplier > 0 ? "+" : ""}
                                      {item.gem.manaMultiplier}%
                                    </span>
                                  ) : null}
                                  {item.gem.spiritReservation !== undefined &&
                                  item.gem.spiritReservation > 0 ? (
                                    <span className="text-[10px] text-sky-300 tabular-nums">
                                      精魂 +{item.gem.spiritReservation}
                                    </span>
                                  ) : null}
                                </div>
                                {item.matchedTags.length > 0 ? (
                                  <p className="text-[10px] text-zinc-400">
                                    命中标签：
                                    {item.matchedTags
                                      .map((tag) => GEM_TAG_ZH_LABELS[tag] ?? tag)
                                      .join("、")}
                                  </p>
                                ) : null}
                              </div>

                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={isFull}
                                data-testid={`add-support-${groupIdx}-${item.gem.id}`}
                                onClick={() => handleAddSupport(groupIdx, item.gem.id)}
                                className="h-7 shrink-0 px-2 text-[11px]"
                              >
                                <Sparkles className="h-3 w-3 text-amber-400" aria-hidden />
                                <span>连入</span>
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
