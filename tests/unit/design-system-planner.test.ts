import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { buildGraphIndex } from "@/domain/passive-tree/graph";
import { planPassiveRoute } from "@/domain/passive-tree/planner";
import { comparePassiveRoutes } from "@/domain/passive-tree/compare";
import type { PassiveTreeGraph } from "@/domain/passive-tree/schema";
import {
  BUDGET_SAMPLE_DISCLAIMER,
  BudgetOverview,
  CurrencyValue,
  DEFAULT_BUDGET_CATEGORIES,
  PLAN_STORAGE_KEY,
  PLAN_STORAGE_VERSION,
  PlannerActions,
  PlannerHeader,
  PlannerTabs,
  ROUTE_COLOR_SLOTS,
  ROUTE_COLOR_TOKENS,
  RouteComparisonTable,
  RoutePlanCard,
  RouteSidebar,
  assignNextRouteColorSlot,
  createRoutePlan,
  deleteRoutePlan,
  duplicateRoutePlan,
  editRoutePlan,
  exportRoutePlansToJson,
  getRouteColorToken,
  importRoutePlansFromJson,
  loadRoutePlansFromStorage,
  renameRoutePlan,
  saveRoutePlansToStorage,
  toggleRoutePlanVisibility,
  type RoutePlanRecord,
} from "@/design-system/planner";

const ROOT = process.cwd();
const PLANNER_DIR = path.join(ROOT, "src", "design-system", "planner");

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

function buildSampleGraph(): PassiveTreeGraph {
  return {
    metadata: {
      schemaVersion: "1.0.0",
      gameVersion: "poe2-test",
      dataRevision: 1,
      updatedAt: "2026-12-15",
      status: "sample",
      isSample: true,
      sources: [{ name: "unit-test", url: "https://example.invalid", accessedAt: "2026-12-15" }],
    },
    classStarts: [{ classId: "sorceress", name: "魔巫", startNodeId: "start" }],
    nodes: [
      {
        id: "start",
        name: "魔巫起点",
        kind: "class_start",
        position: { x: 0, y: 0 },
        cost: 0,
        tags: [],
        attributes: [],
      },
      {
        id: "n1",
        name: "奥术涌动",
        kind: "small",
        position: { x: 10, y: 0 },
        cost: 1,
        tags: ["spell"],
        attributes: [
          { key: "pct_increased_spell_damage", label: "法术伤害提高", value: 12, unit: "%" },
        ],
      },
      {
        id: "n2",
        name: "星界护盾",
        kind: "notable",
        position: { x: 20, y: 0 },
        cost: 1,
        tags: ["es"],
        attributes: [
          {
            key: "pct_increased_maximum_energy_shield",
            label: "最大能量护盾提高",
            value: 24,
            unit: "%",
          },
        ],
      },
      {
        id: "n3",
        name: "烈焰之心",
        kind: "notable",
        position: { x: 10, y: 12 },
        cost: 1,
        tags: ["fire"],
        attributes: [
          { key: "pct_increased_fire_damage", label: "火焰伤害提高", value: 30, unit: "%" },
        ],
      },
    ],
    edges: [
      { from: "start", to: "n1", bidirectional: true, weight: 1 },
      { from: "n1", to: "n2", bidirectional: true, weight: 1 },
      { from: "start", to: "n3", bidirectional: true, weight: 1 },
    ],
  };
}

describe("Desktop Design System V1.0 — Sprint 05 Planner & Analysis (PLAN-001..012, ANALYSIS-001..008)", () => {
  it("supports RoutePlanRecord CRUD, --ds-route-a..d assignment, duplicate, rename, and delete", () => {
    let plans: RoutePlanRecord[] = [];

    for (let i = 0; i < 4; i += 1) {
      plans = createRoutePlan(plans, {
        id: `p-${i + 1}`,
        name: `路线方案 ${i + 1}`,
        startNodeId: "start",
        targetNodeIds: [`n${i + 1}`],
        pointBudget: 80 + i * 10,
        now: `2026-12-15T00:00:0${i}Z`,
      });
    }

    expect(plans).toHaveLength(4);
    const assignedSlots = new Set(plans.map((p) => p.colorSlot));
    expect(assignedSlots).toEqual(new Set(ROUTE_COLOR_SLOTS));
    expect(getRouteColorToken("route-a")).toBe("var(--ds-route-a)");
    expect(ROUTE_COLOR_TOKENS["route-d"]).toBe("var(--ds-route-d)");
    expect(assignNextRouteColorSlot(plans)).toBe("route-a");

    // Edit & rename
    plans = editRoutePlan(plans, "p-1", { pointBudget: 95, notes: "ES 优先" });
    expect(plans.find((p) => p.id === "p-1")?.pointBudget).toBe(95);

    plans = renameRoutePlan(plans, "p-1", "  冰霜护盾主线  ");
    expect(plans.find((p) => p.id === "p-1")?.name).toBe("冰霜护盾主线");

    // Empty rename is a safe no-op
    plans = renameRoutePlan(plans, "p-1", "   ");
    expect(plans.find((p) => p.id === "p-1")?.name).toBe("冰霜护盾主线");

    // Visibility toggle
    plans = toggleRoutePlanVisibility(plans, "p-1", false);
    expect(plans.find((p) => p.id === "p-1")?.visible).toBe(false);

    // Duplicate
    plans = duplicateRoutePlan(plans, "p-1", { newId: "p-1-copy" });
    expect(plans).toHaveLength(5);
    const copy = plans.find((p) => p.id === "p-1-copy");
    expect(copy?.name).toBe("冰霜护盾主线 (副本)");
    expect(copy?.visible).toBe(true);

    // Delete
    plans = deleteRoutePlan(plans, "p-1-copy");
    expect(plans).toHaveLength(4);
    expect(plans.some((p) => p.id === "p-1-copy")).toBe(false);
  });

  it("exports valid JSON, rejects malformed JSON and invalid schemas (PLAN-011), and round-trips via localStorage (PLAN-012)", () => {
    const plans = createRoutePlan([], {
      id: "alpha",
      name: "电弧暴击",
      startNodeId: "start",
      targetNodeIds: ["n1", "n2"],
      pointBudget: 100,
      benefitWeights: { pct_increased_spell_damage: 1.5 },
      now: "2026-12-15T10:00:00Z",
    });

    const json = exportRoutePlansToJson(plans, "alpha");
    const imported = importRoutePlansFromJson(json);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.data.version).toBe(PLAN_STORAGE_VERSION);
      expect(imported.data.activePlanId).toBe("alpha");
      expect(imported.data.plans).toHaveLength(1);
      expect(imported.data.plans[0]?.colorSlot).toBe("route-a");
    }

    // Malformed JSON / invalid schema rejections
    const malformedCases = [
      "",
      "   ",
      "{not-valid-json",
      "null",
      "{}",
      JSON.stringify({ version: "9.9.9", activePlanId: null, plans: [] }),
      JSON.stringify({
        version: PLAN_STORAGE_VERSION,
        activePlanId: null,
        plans: [{ id: "", name: "x", colorSlot: "route-x", visible: true, startNodeId: "" }],
      }),
    ];

    for (const payload of malformedCases) {
      const res = importRoutePlansFromJson(payload);
      expect(res.ok).toBe(false);
    }

    // localStorage round-trip + corrupt JSON recovery + SSR null storage safety
    const storage = createMemoryStorage();
    const saved = saveRoutePlansToStorage(
      { version: PLAN_STORAGE_VERSION, activePlanId: "alpha", plans },
      storage,
      PLAN_STORAGE_KEY
    );
    expect(saved).toBe(true);

    const loaded = loadRoutePlansFromStorage(storage, PLAN_STORAGE_KEY);
    expect(loaded.plans).toHaveLength(1);
    expect(loaded.activePlanId).toBe("alpha");

    storage.setItem(PLAN_STORAGE_KEY, "{corrupted-json");
    const recovered = loadRoutePlansFromStorage(storage, PLAN_STORAGE_KEY);
    expect(recovered.plans).toEqual([]);
    expect(recovered.activePlanId).toBeNull();

    const ssrFallback = loadRoutePlansFromStorage(null);
    expect(ssrFallback.plans).toEqual([]);
    expect(saveRoutePlansToStorage(loaded, null)).toBe(false);
  });

  it("integrates comparePassiveRoutes with RouteComparisonTable and renders Planner UI primitives", () => {
    const graph = buildSampleGraph();
    const index = buildGraphIndex(graph);

    const planA = planPassiveRoute(index, {
      startNodeId: "start",
      targetNodeIds: ["n2"],
      pointBudget: 5,
    });
    const planB = planPassiveRoute(index, {
      startNodeId: "start",
      targetNodeIds: ["n3"],
      pointBudget: 0,
    });

    const comparison = comparePassiveRoutes("护盾路线", planA, "烈焰路线", planB);
    expect(comparison.feasibilityA).toBe("feasible");
    expect(comparison.feasibilityB).toBe("over-budget");

    const comparisonHtml = renderToStaticMarkup(
      React.createElement(RouteComparisonTable, {
        comparison,
        routeAColorSlot: "route-a",
        routeBColorSlot: "route-b",
      })
    );
    expect(comparisonHtml).toContain("护盾路线");
    expect(comparisonHtml).toContain("烈焰路线");
    expect(comparisonHtml).toContain("可行");
    expect(comparisonHtml).toContain("超出预算");
    expect(comparisonHtml).toContain("ds-type-numeric");
    expect(comparisonHtml).toContain("最大能量护盾提高");
    expect(comparisonHtml).toContain("火焰伤害提高");

    const emptyComparisonHtml = renderToStaticMarkup(
      React.createElement(RouteComparisonTable, { comparison: null })
    );
    expect(emptyComparisonHtml).toContain("尚未生成对比数据");

    const headerHtml = renderToStaticMarkup(
      React.createElement(PlannerHeader, {
        activePlanName: "护盾路线",
        allocatedPoints: 3,
        pointBudget: 100,
        actions: React.createElement(PlannerActions, {
          onCreatePlan: () => {},
          onImportJson: () => {},
          onExportJson: () => {},
          onShare: () => {},
        }),
      })
    );
    expect(headerHtml).toContain("天赋路线规划工作台");
    expect(headerHtml).toContain("新建方案");
    expect(headerHtml).toContain("导入导出");
    expect(headerHtml).toContain("分享");
    expect(headerHtml).toContain("导出");

    const tabsHtml = renderToStaticMarkup(
      React.createElement(PlannerTabs, {
        value: "tree",
        onValueChange: () => {},
      })
    );
    expect(tabsHtml).toContain("天赋树");
    expect(tabsHtml).toContain("路线对比");
    expect(tabsHtml).toContain("预算构建");

    const plans = createRoutePlan([], {
      id: "plan-a",
      name: "星界法术",
      startNodeId: "start",
      targetNodeIds: ["n1", "n2"],
      pointBudget: 90,
    });
    const sidebarHtml = renderToStaticMarkup(
      React.createElement(RouteSidebar, {
        plans,
        activePlanId: "plan-a",
        allocatedPointsByPlanId: { "plan-a": 3 },
        searchQuery: "ES",
        searchMatches: [{ id: "n2", name: "星界护盾", kindLabel: "核心" }],
        onSearchQueryChange: () => {},
        onSelectPlan: () => {},
        onToggleVisibility: () => {},
        onCompareRoutes: () => {},
      })
    );
    expect(sidebarHtml).toContain("星界法术");
    expect(sidebarHtml).toContain("星界护盾");
    expect(sidebarHtml).toContain("路线对比分析");

    const cardHtml = renderToStaticMarkup(
      React.createElement(RoutePlanCard, {
        plan: plans[0]!,
        isActive: true,
        allocatedPoints: 3,
      })
    );
    expect(cardHtml).toContain("var(--ds-route-a)");
  });

  it("enforces ADR-007 Decision D non-live-price disclaimer in BudgetOverview & CurrencyValue", () => {
    const currencyHtml = renderToStaticMarkup(
      React.createElement(CurrencyValue, { amount: 2.5, currency: "divine" })
    );
    expect(currencyHtml).toContain("神圣石");
    expect(currencyHtml).toContain("2.5");
    expect(currencyHtml).toContain("示例");
    expect(currencyHtml).toContain("ds-type-numeric");

    const chaosHtml = renderToStaticMarkup(
      React.createElement(CurrencyValue, { amount: 18, currency: "chaos" })
    );
    expect(chaosHtml).toContain("混沌石");
    expect(chaosHtml).toContain("示例");

    const exaltedHtml = renderToStaticMarkup(
      React.createElement(CurrencyValue, { amount: 12, currency: "exalted" })
    );
    expect(exaltedHtml).toContain("崇高石");
    expect(exaltedHtml).toContain("示例");

    const budgetHtml = renderToStaticMarkup(React.createElement(BudgetOverview));
    expect(budgetHtml).toContain(BUDGET_SAMPLE_DISCLAIMER);
    expect(budgetHtml).toContain("ADR-007");
    expect(budgetHtml).toContain('type="number"');
    for (const cat of DEFAULT_BUDGET_CATEGORIES) {
      expect(budgetHtml).toContain(cat.name);
    }
  });

  it("uses --ds-* tokens across all planner files without legacy hardcoded Vaal Codex colors", () => {
    const expectedFiles = [
      "plan-storage.ts",
      "planner-header.tsx",
      "planner-tabs.tsx",
      "planner-actions.tsx",
      "route-plan-card.tsx",
      "route-sidebar.tsx",
      "route-comparison-table.tsx",
      "currency-value.tsx",
      "budget-overview.tsx",
      "index.ts",
    ];

    for (const file of expectedFiles) {
      const fullPath = path.join(PLANNER_DIR, file);
      expect(fs.existsSync(fullPath)).toBe(true);
      const src = fs.readFileSync(fullPath, "utf8");
      if (file !== "index.ts") {
        expect(src).toMatch(
          /--ds-|ds-type-|OrnateFrame|OrnatePanel|GameTabs|OrnateButton|Checkbox|SearchInput|GameBadge/
        );
      }
      expect(src).not.toMatch(/#111112|#1e1e24|#d3bc8e/i);
    }
  });
});
