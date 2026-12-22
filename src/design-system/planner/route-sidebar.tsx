"use client";

import * as React from "react";
import { GitCompare, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  EmptyState,
  GameBadge,
  OrnateButton,
  OrnatePanel,
  ScrollArea,
  SearchInput,
} from "../components";
import type { RoutePlanRecord } from "./plan-storage";
import { RoutePlanCard } from "./route-plan-card";

export interface RouteSidebarSearchMatch {
  id: string;
  name: string;
  kindLabel?: string;
}

export interface RouteSidebarProps {
  plans: readonly RoutePlanRecord[];
  activePlanId: string | null;
  allocatedPointsByPlanId?: Readonly<Record<string, number>>;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  onClearSearch?: () => void;
  searchMatches?: readonly RouteSidebarSearchMatch[];
  onSelectSearchMatch?: (nodeId: string) => void;
  onSelectPlan: (id: string) => void;
  onToggleVisibility: (id: string, visible: boolean) => void;
  onCreatePlan?: () => void;
  onRenamePlan?: (id: string, nextName: string) => void;
  onDuplicatePlan?: (id: string) => void;
  onDeletePlan?: (id: string) => void;
  onCompareRoutes?: () => void;
  maxListHeight?: number | string;
  className?: string;
}

/** PLAN-004: Planner route sidebar containing node search input, plan list with visibility toggles, and compare trigger. */
export function RouteSidebar({
  plans,
  activePlanId,
  allocatedPointsByPlanId,
  searchQuery,
  onSearchQueryChange,
  onClearSearch,
  searchMatches,
  onSelectSearchMatch,
  onSelectPlan,
  onToggleVisibility,
  onCreatePlan,
  onRenamePlan,
  onDuplicatePlan,
  onDeletePlan,
  onCompareRoutes,
  maxListHeight = 380,
  className,
}: RouteSidebarProps) {
  const visibleCount = plans.filter((p) => p.visible).length;
  const canCompare = plans.length >= 2 && Boolean(onCompareRoutes);

  return (
    <OrnatePanel
      as="aside"
      variant="plain"
      padding="sm"
      title="路线方案"
      subtitle="勾选显隐以同屏叠加多条路径"
      headerActions={
        onCreatePlan ? (
          <OrnateButton
            variant="secondary"
            size="xs"
            leftIcon={<Plus className="h-3 w-3" />}
            onClick={onCreatePlan}
          >
            新建
          </OrnateButton>
        ) : null
      }
      className={cn("w-full bg-[var(--ds-bg-panel)]", className)}
      footer={
        <div className="space-y-2">
          <div className="flex items-center justify-between ds-type-caption text-[var(--ds-text-muted)]">
            <span>可见路线</span>
            <span className="ds-type-numeric text-[var(--ds-text-secondary)]">
              {visibleCount} / {plans.length}
            </span>
          </div>
          <OrnateButton
            variant="arcane"
            size="sm"
            className="w-full"
            disabled={!canCompare}
            leftIcon={<GitCompare className="h-3.5 w-3.5" />}
            onClick={onCompareRoutes}
          >
            路线对比分析
          </OrnateButton>
        </div>
      }
    >
      <div className="space-y-3">
        <SearchInput
          size="md"
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
          onClear={onClearSearch ?? (() => onSearchQueryChange(""))}
          placeholder="搜索天赋节点（如 ES / 狂热誓言）"
          aria-label="搜索天赋节点"
        />

        {searchQuery.trim().length > 0 && searchMatches && searchMatches.length > 0 ? (
          <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-input)] p-1.5 space-y-1">
            <div className="flex items-center justify-between px-1 ds-type-caption text-[var(--ds-text-muted)]">
              <span>匹配节点</span>
              <GameBadge tone="cyan" size="sm">
                <span className="ds-type-numeric">{searchMatches.length}</span>
              </GameBadge>
            </div>
            <ul className="max-h-32 overflow-y-auto ds-scrollbar space-y-0.5">
              {searchMatches.map((node) => (
                <li key={node.id}>
                  <button
                    type="button"
                    onClick={() => onSelectSearchMatch?.(node.id)}
                    className="flex w-full items-center justify-between gap-2 rounded-[var(--ds-radius-xs)] px-2 py-1 text-left ds-type-caption text-[var(--ds-text-primary)] hover:bg-[var(--ds-bg-hover)] hover:text-[var(--ds-gold-bright)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ds-gold-primary)]"
                  >
                    <span className="truncate">{node.name}</span>
                    {node.kindLabel ? (
                      <span className="shrink-0 text-[11px] text-[var(--ds-text-muted)]">
                        {node.kindLabel}
                      </span>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {plans.length === 0 ? (
          <EmptyState
            title="暂无路线方案"
            description="点击右上角「新建」创建第一条天赋规划路线。"
          />
        ) : (
          <ScrollArea maxHeight={maxListHeight}>
            <div className="space-y-2">
              {plans.map((plan) => (
                <RoutePlanCard
                  key={plan.id}
                  plan={plan}
                  isActive={plan.id === activePlanId}
                  allocatedPoints={allocatedPointsByPlanId?.[plan.id]}
                  onSelect={onSelectPlan}
                  onToggleVisibility={onToggleVisibility}
                  onRename={onRenamePlan}
                  onDuplicate={onDuplicatePlan}
                  onDelete={onDeletePlan}
                />
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    </OrnatePanel>
  );
}
