"use client";

import * as React from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { GameBadge, Input, OrnateButton, OrnatePanel, Select } from "../components";
import { CurrencyValue, type CurrencyOrbKind } from "./currency-value";

export const BUDGET_SAMPLE_DISCLAIMER = "示例模板 · 非实时市价" as const;

export interface BudgetCategoryEstimate {
  id: string;
  name: string;
  hint?: string;
  currency: CurrencyOrbKind;
  estimate: number;
}

export const DEFAULT_BUDGET_CATEGORIES: readonly BudgetCategoryEstimate[] = [
  {
    id: "weapon",
    name: "武器 / 法杖",
    hint: "示例模板初值，请按个人配装修改",
    currency: "divine",
    estimate: 2,
  },
  {
    id: "armour",
    name: "胸甲与防具",
    hint: "包含头盔、手套、鞋子",
    currency: "exalted",
    estimate: 15,
  },
  {
    id: "accessories",
    name: "项链与戒指",
    hint: "抗性与属性补足部位",
    currency: "exalted",
    estimate: 10,
  },
  {
    id: "jewels",
    name: "天赋珠宝与星团",
    hint: "可按实际孔位自定义",
    currency: "chaos",
    estimate: 20,
  },
  {
    id: "gems",
    name: "技能与辅助宝石",
    hint: "品质与打孔成本预估",
    currency: "chaos",
    estimate: 12,
  },
];

const CURRENCY_SELECT_OPTIONS = [
  { value: "divine", label: "神圣石 (Divine)" },
  { value: "exalted", label: "崇高石 (Exalted)" },
  { value: "chaos", label: "混沌石 (Chaos)" },
] as const;

export interface BudgetOverviewProps {
  categories?: readonly BudgetCategoryEstimate[];
  defaultCategories?: readonly BudgetCategoryEstimate[];
  onCategoriesChange?: (next: BudgetCategoryEstimate[]) => void;
  title?: string;
  className?: string;
}

function cloneDefaultCategories(
  source: readonly BudgetCategoryEstimate[]
): BudgetCategoryEstimate[] {
  return source.map((item) => ({ ...item }));
}

/** ANALYSIS-006 / ANALYSIS-008: Build budget overview enforcing ADR-007 Decision D ("示例模板 · 非实时市价") with user-editable numeric estimates. */
export function BudgetOverview({
  categories,
  defaultCategories = DEFAULT_BUDGET_CATEGORIES,
  onCategoriesChange,
  title = "构筑造价预算模板",
  className,
}: BudgetOverviewProps) {
  const [internalCategories, setInternalCategories] = React.useState<BudgetCategoryEstimate[]>(() =>
    cloneDefaultCategories(defaultCategories)
  );

  const items = categories ?? internalCategories;

  function updateItems(next: BudgetCategoryEstimate[]) {
    if (!categories) {
      setInternalCategories(next);
    }
    onCategoriesChange?.(next);
  }

  function handleAmountChange(id: string, rawValue: string) {
    const parsed = Number(rawValue);
    const safeEstimate = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    updateItems(items.map((item) => (item.id === id ? { ...item, estimate: safeEstimate } : item)));
  }

  function handleCurrencyChange(id: string, nextCurrency: string) {
    if (nextCurrency !== "divine" && nextCurrency !== "chaos" && nextCurrency !== "exalted") {
      return;
    }
    updateItems(items.map((item) => (item.id === id ? { ...item, currency: nextCurrency } : item)));
  }

  function handleReset() {
    updateItems(cloneDefaultCategories(defaultCategories));
  }

  const totals = items.reduce<Record<CurrencyOrbKind, number>>(
    (acc, item) => {
      const val = Number.isFinite(item.estimate) && item.estimate >= 0 ? item.estimate : 0;
      acc[item.currency] += val;
      return acc;
    },
    { divine: 0, exalted: 0, chaos: 0 }
  );

  return (
    <OrnatePanel
      variant="ornate"
      title={title}
      subtitle="支持按部位自定义通货估算，所有初始数值仅为排版演示模板"
      headerActions={
        <div className="flex flex-wrap items-center gap-2">
          <GameBadge tone="warning" size="sm" diamond>
            {BUDGET_SAMPLE_DISCLAIMER}
          </GameBadge>
          <OrnateButton
            variant="ghost"
            size="xs"
            leftIcon={<RotateCcw className="h-3 w-3" />}
            onClick={handleReset}
          >
            恢复模板
          </OrnateButton>
        </div>
      }
      className={cn("bg-[var(--ds-bg-panel)]", className)}
    >
      <div className="space-y-4">
        {/* Mandatory ADR-007 Decision D & AGENTS.md Rule 10 non-live-price disclaimer */}
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-[var(--ds-radius-sm)] border border-[var(--ds-warning)]/60 bg-[var(--ds-bg-card)] px-3 py-2.5"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ds-warning)]"
            aria-hidden="true"
          />
          <p className="ds-type-caption text-[var(--ds-text-secondary)]">
            <strong className="text-[var(--ds-warning)]">{BUDGET_SAMPLE_DISCLAIMER}</strong>
            ：本面板不接入实时交易行行情（ADR-007 决策
            D）。以下数值均为静态示例模板，请在下方输入框填写您自己的实际估算。
          </p>
        </div>

        {/* Editable per-category rows */}
        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-1 gap-2.5 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3 sm:grid-cols-[1.2fr_140px_120px_auto] sm:items-center"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="ds-type-small font-medium text-[var(--ds-text-primary)] truncate">
                  {item.name}
                </div>
                {item.hint ? (
                  <div className="ds-type-caption text-[var(--ds-text-muted)] truncate">
                    {item.hint}
                  </div>
                ) : null}
              </div>

              <Select
                size="sm"
                id={`budget-currency-${item.id}`}
                options={CURRENCY_SELECT_OPTIONS}
                value={item.currency}
                onValueChange={(next) => handleCurrencyChange(item.id, next)}
              />

              <Input
                size="sm"
                type="number"
                min={0}
                step={0.5}
                aria-label={`${item.name} 自定义估算数量`}
                value={String(item.estimate)}
                onChange={(e) => handleAmountChange(item.id, e.target.value)}
                className="ds-type-numeric text-right"
              />

              <div className="flex justify-end">
                <CurrencyValue amount={item.estimate} currency={item.currency} size="sm" />
              </div>
            </div>
          ))}
        </div>

        {/* Total summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-input)] px-3.5 py-2.5">
          <div className="space-y-0.5">
            <div className="ds-type-small font-semibold text-[var(--ds-gold-bright)]">
              自定义预算合计
            </div>
            <div className="ds-type-caption text-[var(--ds-text-muted)]">
              按通货分类汇总（{BUDGET_SAMPLE_DISCLAIMER}）
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CurrencyValue amount={totals.divine} currency="divine" />
            <CurrencyValue amount={totals.exalted} currency="exalted" />
            <CurrencyValue amount={totals.chaos} currency="chaos" />
          </div>
        </div>
      </div>
    </OrnatePanel>
  );
}
