import * as React from "react";
import { ArrowLeftRight } from "lucide-react";
import type { RouteComparisonResult, RouteFeasibility } from "@/domain/passive-tree/compare";
import { localizeAttributeLabel } from "@/domain/passive-tree/attribute-i18n";
import { cn } from "@/lib/utils";
import {
  EmptyState,
  GameBadge,
  OrnateButton,
  OrnatePanel,
  type GameBadgeTone,
} from "../components";
import { ROUTE_COLOR_TOKENS, type RouteColorSlot } from "./plan-storage";

export interface RouteComparisonTableProps {
  comparison: RouteComparisonResult | null;
  routeAColorSlot?: RouteColorSlot;
  routeBColorSlot?: RouteColorSlot;
  onSwapRoutes?: () => void;
  className?: string;
}

const FEASIBILITY_META: Readonly<Record<RouteFeasibility, { label: string; tone: GameBadgeTone }>> =
  {
    feasible: { label: "可行", tone: "success" },
    "over-budget": { label: "超出预算", tone: "warning" },
    unreachable: { label: "不可达", tone: "danger" },
  };

function formatSignedNumber(value: number, decimals = 0): string {
  const formatted = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
  if (value > 0) return `+${formatted}`;
  return formatted;
}

function deltaTextClass(delta: number, lowerIsBetter = false): string {
  if (delta === 0) return "text-[var(--ds-text-muted)]";
  const favorable = lowerIsBetter ? delta < 0 : delta > 0;
  return favorable ? "text-[var(--ds-success)]" : "text-[var(--ds-danger)]";
}

/** ANALYSIS-001..005: Side-by-side route comparison table consuming comparePassiveRoutes output with tabular numeric deltas. */
export function RouteComparisonTable({
  comparison,
  routeAColorSlot = "route-a",
  routeBColorSlot = "route-b",
  onSwapRoutes,
  className,
}: RouteComparisonTableProps) {
  if (!comparison) {
    return (
      <OrnatePanel
        title="路线对比分析"
        subtitle="选择至少两条路线进行属性与点数收益对比"
        className={className}
      >
        <EmptyState
          title="尚未生成对比数据"
          description="请在左侧路线方案列表中保留或选择两条方案后触发对比。"
        />
      </OrnatePanel>
    );
  }

  const feasA = FEASIBILITY_META[comparison.feasibilityA];
  const feasB = FEASIBILITY_META[comparison.feasibilityB];
  const colorA = ROUTE_COLOR_TOKENS[routeAColorSlot];
  const colorB = ROUTE_COLOR_TOKENS[routeBColorSlot];

  return (
    <OrnatePanel
      variant="ornate"
      title="路线对比分析"
      subtitle="基于 comparePassiveRoutes 实时计算的点数、路径权重、共有/独占节点与属性收益差值"
      headerActions={
        onSwapRoutes ? (
          <OrnateButton
            variant="secondary"
            size="xs"
            leftIcon={<ArrowLeftRight className="h-3.5 w-3.5" />}
            onClick={onSwapRoutes}
          >
            互换 A/B
          </OrnateButton>
        ) : null
      }
      className={cn("bg-[var(--ds-bg-panel)]", className)}
    >
      <div className="space-y-4">
        {/* Route headers + feasibility */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: colorA }}
              />
              <span className="ds-type-small font-semibold text-[var(--ds-text-primary)] truncate">
                A · {comparison.labelA}
              </span>
            </div>
            <GameBadge tone={feasA.tone} size="sm">
              {feasA.label}
            </GameBadge>
          </div>

          <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: colorB }}
              />
              <span className="ds-type-small font-semibold text-[var(--ds-text-primary)] truncate">
                B · {comparison.labelB}
              </span>
            </div>
            <GameBadge tone={feasB.tone} size="sm">
              {feasB.label}
            </GameBadge>
          </div>
        </div>

        {/* Summary KPI grid */}
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-2.5 space-y-1">
            <div className="ds-type-caption text-[var(--ds-text-muted)]">已分配点数 (A / B)</div>
            <div className="ds-type-numeric text-sm font-semibold text-[var(--ds-text-primary)]">
              {comparison.pointsA} / {comparison.pointsB}{" "}
              <span className={cn("text-xs", deltaTextClass(comparison.pointsDelta, true))}>
                ({formatSignedNumber(comparison.pointsDelta)})
              </span>
            </div>
          </div>

          <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-2.5 space-y-1">
            <div className="ds-type-caption text-[var(--ds-text-muted)]">收益评分 (A / B)</div>
            <div className="ds-type-numeric text-sm font-semibold text-[var(--ds-text-primary)]">
              {comparison.benefitScoreA.toFixed(1)} / {comparison.benefitScoreB.toFixed(1)}{" "}
              <span className={cn("text-xs", deltaTextClass(comparison.benefitScoreDelta))}>
                ({formatSignedNumber(comparison.benefitScoreDelta, 1)})
              </span>
            </div>
          </div>

          <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-2.5 space-y-1">
            <div className="ds-type-caption text-[var(--ds-text-muted)]">共同节点数</div>
            <div className="ds-type-numeric text-sm font-semibold text-[var(--ds-gold-bright)]">
              {comparison.sharedNodeIds.length}
            </div>
          </div>

          <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-2.5 space-y-1">
            <div className="ds-type-caption text-[var(--ds-text-muted)]">
              差异节点 (仅 A / 仅 B)
            </div>
            <div className="ds-type-numeric text-sm font-semibold text-[var(--ds-text-primary)]">
              <span style={{ color: colorA }}>{comparison.onlyInA.length}</span>
              {" / "}
              <span style={{ color: colorB }}>{comparison.onlyInB.length}</span>
            </div>
          </div>
        </div>

        {/* Core metrics + attribute deltas table */}
        <div className="overflow-x-auto rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-input)] ds-scrollbar">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] ds-type-caption text-[var(--ds-text-secondary)]">
                <th className="px-3 py-2 font-medium">属性 / 指标</th>
                <th className="px-3 py-2 text-right font-medium">方案 A</th>
                <th className="px-3 py-2 text-right font-medium">方案 B</th>
                <th className="px-3 py-2 text-right font-medium">差值 (B - A)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ds-border-subtle)] ds-type-small">
              <tr>
                <td className="px-3 py-2 text-[var(--ds-text-primary)]">分配天赋点数</td>
                <td className="px-3 py-2 text-right ds-type-numeric text-[var(--ds-text-primary)]">
                  {comparison.pointsA}
                </td>
                <td className="px-3 py-2 text-right ds-type-numeric text-[var(--ds-text-primary)]">
                  {comparison.pointsB}
                </td>
                <td
                  className={cn(
                    "px-3 py-2 text-right ds-type-numeric font-medium",
                    deltaTextClass(comparison.pointsDelta, true)
                  )}
                >
                  {formatSignedNumber(comparison.pointsDelta)}
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2 text-[var(--ds-text-primary)]">基础边权总和</td>
                <td className="px-3 py-2 text-right ds-type-numeric text-[var(--ds-text-primary)]">
                  {comparison.baseEdgeWeightA.toFixed(1)}
                </td>
                <td className="px-3 py-2 text-right ds-type-numeric text-[var(--ds-text-primary)]">
                  {comparison.baseEdgeWeightB.toFixed(1)}
                </td>
                <td
                  className={cn(
                    "px-3 py-2 text-right ds-type-numeric font-medium",
                    deltaTextClass(comparison.baseEdgeWeightDelta, true)
                  )}
                >
                  {formatSignedNumber(comparison.baseEdgeWeightDelta, 1)}
                </td>
              </tr>

              {comparison.attributeDeltas.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-3 py-4 text-center ds-type-caption text-[var(--ds-text-muted)]"
                  >
                    当前两条路线暂无可对比的节点属性词条。
                  </td>
                </tr>
              ) : (
                comparison.attributeDeltas.map((attr) => {
                  const unitSuffix = attr.unit ? ` ${attr.unit}` : "";
                  const localized = localizeAttributeLabel(attr.key, attr.label);
                  return (
                    <tr key={attr.key} className="hover:bg-[var(--ds-bg-hover)]/40">
                      <td className="px-3 py-2 text-[var(--ds-text-primary)]">{localized}</td>
                      <td className="px-3 py-2 text-right ds-type-numeric text-[var(--ds-text-secondary)]">
                        {attr.valueA}
                        {unitSuffix}
                      </td>
                      <td className="px-3 py-2 text-right ds-type-numeric text-[var(--ds-text-secondary)]">
                        {attr.valueB}
                        {unitSuffix}
                      </td>
                      <td
                        className={cn(
                          "px-3 py-2 text-right ds-type-numeric font-medium",
                          deltaTextClass(attr.delta)
                        )}
                      >
                        {formatSignedNumber(attr.delta)}
                        {unitSuffix}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </OrnatePanel>
  );
}
