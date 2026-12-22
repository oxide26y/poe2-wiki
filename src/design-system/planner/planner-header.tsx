import * as React from "react";
import { Compass } from "lucide-react";
import { cn } from "@/lib/utils";
import { GameBadge } from "../components";
import { MetalDivider, OrnateFrame } from "../decorative";

export interface PlannerHeaderProps {
  title?: string;
  subtitle?: string;
  datasetVersion?: string;
  activePlanName?: string | null;
  allocatedPoints?: number;
  pointBudget?: number | null;
  actions?: React.ReactNode;
  className?: string;
}

/** PLAN-001: Desktop passive-tree planner workbench header with active plan status, point budget readout, and action slot. */
export function PlannerHeader({
  title = "天赋路线规划工作台",
  subtitle = "支持多方案同画布叠加对比、节点路径优化与构筑预算模板估算",
  datasetVersion = "PoE2 1.0.0",
  activePlanName,
  allocatedPoints,
  pointBudget,
  actions,
  className,
}: PlannerHeaderProps) {
  const hasPoints = typeof allocatedPoints === "number";
  const isOverBudget =
    hasPoints && typeof pointBudget === "number" && allocatedPoints > pointBudget;

  return (
    <OrnateFrame
      variant="ornate"
      padding="md"
      as="section"
      aria-label={title}
      className={cn("bg-[var(--ds-bg-panel)]", className)}
    >
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-card)] text-[var(--ds-gold-primary)]"
              >
                <Compass className="h-4 w-4" />
              </span>
              <h1 className="ds-type-section font-semibold text-[var(--ds-gold-bright)] truncate">
                {title}
              </h1>
              <GameBadge tone="gold" size="sm" diamond>
                {datasetVersion}
              </GameBadge>
              {activePlanName ? (
                <GameBadge tone="cyan" size="sm">
                  当前：{activePlanName}
                </GameBadge>
              ) : null}
              {hasPoints ? (
                <GameBadge tone={isOverBudget ? "warning" : "neutral"} size="sm">
                  <span className="ds-type-numeric">
                    点数 {allocatedPoints}
                    {typeof pointBudget === "number" ? ` / ${pointBudget}` : ""}
                  </span>
                </GameBadge>
              ) : null}
            </div>
            {subtitle ? (
              <p className="ds-type-small text-[var(--ds-text-secondary)]">{subtitle}</p>
            ) : null}
          </div>

          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>

        <MetalDivider variant="diamond" />
      </header>
    </OrnateFrame>
  );
}
