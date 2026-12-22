"use client";

import * as React from "react";
import { GameTabs, type GameTabItem, type GameTabsTone } from "../components";

export type PlannerTabKey = "tree" | "comparison" | "budget";

export interface PlannerTabsProps {
  value: PlannerTabKey;
  onValueChange: (value: PlannerTabKey) => void;
  tone?: GameTabsTone;
  counts?: Partial<Record<PlannerTabKey, number>>;
  panels?: Partial<Record<PlannerTabKey, React.ReactNode>>;
  ariaLabel?: string;
  className?: string;
  panelClassName?: string;
}

const PLANNER_TAB_DEFS: ReadonlyArray<{ value: PlannerTabKey; label: string }> = [
  { value: "tree", label: "天赋树" },
  { value: "comparison", label: "路线对比" },
  { value: "budget", label: "预算构建" },
];

/** PLAN-002: Planner workbench view switcher wrapping GameTabs for 天赋树 / 路线对比 / 预算构建. */
export function PlannerTabs({
  value,
  onValueChange,
  tone = "cyan",
  counts,
  panels,
  ariaLabel = "规划器视图切换",
  className,
  panelClassName,
}: PlannerTabsProps) {
  const items: GameTabItem[] = PLANNER_TAB_DEFS.map((tab) => ({
    value: tab.value,
    label: tab.label,
    count: counts?.[tab.value],
    content: panels?.[tab.value],
  }));

  return (
    <GameTabs
      items={items}
      value={value}
      onValueChange={(next) => onValueChange(next as PlannerTabKey)}
      tone={tone}
      ariaLabel={ariaLabel}
      className={className}
      panelClassName={panelClassName}
    />
  );
}
