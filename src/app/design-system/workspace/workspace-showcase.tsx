"use client";

import * as React from "react";
import Link from "next/link";
import { Home, LayoutGrid } from "lucide-react";
import {
  BudgetOverview,
  DesktopAppShell,
  FavoritesPanel,
  GameBadge,
  PlannerActions,
  PlannerHeader,
  PlannerTabs,
  RouteComparisonTable,
  RouteSidebar,
  SectionHeader,
  TreeCanvasStage,
  WorkspaceGrid,
  createRoutePlan,
  deleteRoutePlan,
  duplicateRoutePlan,
  renameRoutePlan,
  toggleRoutePlanVisibility,
  type PlannerTabKey,
  type RouteColorSlot,
  type RoutePlanRecord,
  type RouteSlot,
  type TreeRouteOverlay,
} from "@/design-system";
import {
  buildGraphIndex,
  comparePassiveRoutes,
  planPassiveRoute,
  searchPassiveNodes,
  type PassiveNodeKind,
  type PassiveTreeGraph,
  type RoutePlanResult,
} from "@/domain/passive-tree";

const SHOWCASE_NAV_LINKS = [
  { label: "总览", href: "/design-system" },
  { label: "UI Kit", href: "/design-system/ui-kit" },
  { label: "首页组件", href: "/design-system/home" },
  { label: "天赋树", href: "/design-system/passive-tree" },
  { label: "工作台", href: "/design-system/workspace", active: true },
  { label: "收藏夹", href: "/design-system/favorites" },
] as const;

const NODE_KIND_ZH: Record<PassiveNodeKind, string> = {
  class_start: "职业起点",
  keystone: "基石天赋",
  notable: "核心天赋",
  mastery: "专精节点",
  jewel_socket: "珠宝插槽",
  small: "小型天赋",
};

const SEED_TIMESTAMP = "2026-12-22T00:00:00.000Z";

function mapColorSlotToRouteSlot(colorSlot: RouteColorSlot): RouteSlot {
  switch (colorSlot) {
    case "route-a":
      return "a";
    case "route-b":
      return "b";
    case "route-c":
      return "c";
    case "route-d":
      return "d";
  }
}

function canonicalEdgeKey(a: string, b: string): string {
  return a < b ? `${a}<->${b}` : `${b}<->${a}`;
}

function buildSeedPlans(graph: PassiveTreeGraph): RoutePlanRecord[] {
  const nodeIds = new Set(graph.nodes.map((node) => node.id));
  const defaultStart =
    graph.classStarts[0]?.startNodeId ??
    graph.nodes.find((node) => node.kind === "class_start")?.id ??
    graph.nodes[0]?.id ??
    "n_start_a";

  return [
    {
      id: "show-plan-a",
      name: "示例进攻主线 A",
      colorSlot: "route-a",
      visible: true,
      ascendancyId: null,
      startNodeId: defaultStart,
      targetNodeIds: ["n_notable_1", "n_keystone_center"].filter((id) => nodeIds.has(id)),
      pointBudget: 12,
      benefitWeights: {},
      notes: "进攻核心主线",
      createdAt: SEED_TIMESTAMP,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "show-plan-b",
      name: "示例稳健防线 B",
      colorSlot: "route-b",
      visible: true,
      ascendancyId: null,
      startNodeId: defaultStart,
      targetNodeIds: ["n_notable_2", "n_notable_3"].filter((id) => nodeIds.has(id)),
      pointBudget: 12,
      benefitWeights: {},
      notes: "防御平衡方案",
      createdAt: SEED_TIMESTAMP,
      updatedAt: SEED_TIMESTAMP,
    },
  ];
}

export interface WorkspaceShowcaseProps {
  initialSampleGraph: PassiveTreeGraph;
}

export function WorkspaceShowcase({ initialSampleGraph }: WorkspaceShowcaseProps) {
  const [plans, setPlans] = React.useState<RoutePlanRecord[]>(() =>
    buildSeedPlans(initialSampleGraph)
  );
  const [activePlanId, setActivePlanId] = React.useState<string | null>(
    () => buildSeedPlans(initialSampleGraph)[0]?.id ?? null
  );
  const [activeTab, setActiveTab] = React.useState<PlannerTabKey>("tree");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [swapComparison, setSwapComparison] = React.useState(false);
  const [statusNotice, setStatusNotice] = React.useState<string | null>(null);
  const planCounterRef = React.useRef(3);

  const graphIndex = React.useMemo(() => buildGraphIndex(initialSampleGraph), [initialSampleGraph]);

  const planResultsById = React.useMemo(() => {
    const map = new Map<string, RoutePlanResult>();
    for (const plan of plans) {
      if (!graphIndex.nodesById.has(plan.startNodeId)) continue;
      const validTargets = plan.targetNodeIds.filter((id) => graphIndex.nodesById.has(id));
      map.set(
        plan.id,
        planPassiveRoute(graphIndex, {
          startNodeId: plan.startNodeId,
          targetNodeIds: validTargets,
          pointBudget: plan.pointBudget,
          benefitWeights: plan.benefitWeights,
        })
      );
    }
    return map;
  }, [graphIndex, plans]);

  const allocatedPointsByPlanId = React.useMemo(() => {
    const record: Record<string, number> = {};
    for (const [planId, result] of planResultsById.entries()) {
      record[planId] = result.allocatedPoints;
    }
    return record;
  }, [planResultsById]);

  const activePlan = plans.find((p) => p.id === activePlanId) ?? plans[0] ?? null;
  const activeResult = activePlan ? (planResultsById.get(activePlan.id) ?? null) : null;

  const routeOverlays = React.useMemo<TreeRouteOverlay[]>(() => {
    return plans
      .filter((plan) => plan.visible)
      .map((plan) => {
        const result = planResultsById.get(plan.id);
        return {
          id: plan.id,
          label: plan.name,
          slot: mapColorSlotToRouteSlot(plan.colorSlot),
          visible: plan.visible,
          nodeIds: result ? result.selectedNodeIds : [plan.startNodeId],
          edgeKeys: result
            ? result.selectedEdges.map((edge) => canonicalEdgeKey(edge.from, edge.to))
            : [],
        };
      });
  }, [planResultsById, plans]);

  const searchMatches = React.useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchPassiveNodes(initialSampleGraph, searchQuery, 8).map((node) => ({
      id: node.id,
      name: node.name,
      kindLabel: NODE_KIND_ZH[node.kind],
    }));
  }, [initialSampleGraph, searchQuery]);

  const comparisonBundle = React.useMemo(() => {
    if (plans.length < 2) return null;
    const first = swapComparison ? plans[1] : plans[0];
    const second = swapComparison ? plans[0] : plans[1];
    if (!first || !second) return null;
    const resultA = planResultsById.get(first.id);
    const resultB = planResultsById.get(second.id);
    if (!resultA || !resultB) return null;
    return {
      comparison: comparePassiveRoutes(first.name, resultA, second.name, resultB),
      slotA: first.colorSlot,
      slotB: second.colorSlot,
    };
  }, [planResultsById, plans, swapComparison]);

  function handleCreatePlan() {
    const startNodeId = activePlan?.startNodeId ?? initialSampleGraph.nodes[0]?.id ?? "n_start_a";
    const num = planCounterRef.current++;
    const next = createRoutePlan(plans, {
      name: `扩展方案 ${num}`,
      startNodeId,
      targetNodeIds: ["n_notable_1"].filter((id) => graphIndex.nodesById.has(id)),
      pointBudget: 12,
      visible: true,
    });
    setPlans(next);
    setActivePlanId(next[0]?.id ?? activePlanId);
    setStatusNotice(`已新建「${next[0]?.name ?? "扩展方案"}」`);
  }

  return (
    <DesktopAppShell
      activeHref="/passive-tree"
      maxWidth="2560"
      headerProps={{
        eyebrow: "DESIGN SYSTEM SHOWCASE · SHOW-010",
        title: "四区规划工作台规范（Workspace & Planner）",
        subtitle:
          "WorkspaceGrid · PlannerHeader · PlannerTabs · PlannerActions · RouteSidebar · RouteComparisonTable · BudgetOverview",
        badgeText: "示例模板 · 非实时市价",
      }}
      footerProps={{
        versionLabel: "Design System Showcase · SHOW-010 · Web PC Workbench",
      }}
    >
      <div data-testid="show-010" className="min-w-0 space-y-6">
        {/* Compact Showcase Breadcrumb */}
        <nav
          aria-label="设计系统 Showcase 导航"
          className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)]/70 bg-[var(--ds-bg-panel)] px-3.5 py-2"
        >
          <div className="flex flex-wrap items-center gap-1.5 ds-type-caption text-[var(--ds-text-muted)]">
            <Home className="h-3.5 w-3.5 text-[var(--ds-gold-primary)]" aria-hidden="true" />
            <Link href="/design-system" className="hover:text-[var(--ds-gold-bright)]">
              设计系统总览
            </Link>
            <span>/</span>
            <Link href="/design-system/ui-kit" className="hover:text-[var(--ds-gold-bright)]">
              UI Kit
            </Link>
            <span>/</span>
            <span className="font-medium text-[var(--ds-gold-bright)]">SHOW-010 工作台组件</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {SHOWCASE_NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  "active" in item && item.active
                    ? "rounded-[var(--ds-radius-xs)] border border-[var(--ds-gold-primary)] bg-[var(--ds-bg-elevated)] px-2 py-0.5 ds-type-caption font-medium text-[var(--ds-gold-bright)]"
                    : "rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-2 py-0.5 ds-type-caption text-[var(--ds-text-secondary)] hover:border-[var(--ds-gold-border)] hover:text-[var(--ds-gold-bright)]"
                }
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>

        {/* PlannerHeader + PlannerActions */}
        <PlannerHeader
          title="四区规划工作台 Showcase"
          subtitle="左侧路线方案栏 + 中央画布/对比/预算标签页 + 右侧分析与收藏抽屉"
          datasetVersion={`示例图 ${initialSampleGraph.nodes.length} 节点`}
          activePlanName={activePlan?.name ?? null}
          allocatedPoints={activeResult?.allocatedPoints}
          pointBudget={activePlan?.pointBudget ?? null}
          actions={
            <PlannerActions
              onCreatePlan={handleCreatePlan}
              onImportJson={() => setStatusNotice("支持 Zod Schema 校验的 JSON 路线导入")}
              onExportJson={() => setStatusNotice("支持标准 JSON 路线方案导出")}
              onExportSummary={() => setStatusNotice("支持路线属性摘要导出")}
              onResetPlans={() => {
                const defaults = buildSeedPlans(initialSampleGraph);
                setPlans(defaults);
                setActivePlanId(defaults[0]?.id ?? null);
                setStatusNotice("已重置工作台示例方案");
              }}
              onShare={() => setStatusNotice("已触发工作台分享动作")}
            />
          }
        />

        {statusNotice ? (
          <div
            role="status"
            className="flex items-center justify-between rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-card)] px-3 py-1.5 ds-type-caption text-[var(--ds-gold-bright)]"
          >
            <span>{statusNotice}</span>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              className="text-[var(--ds-text-muted)] hover:text-[var(--ds-text-primary)]"
            >
              关闭
            </button>
          </div>
        ) : null}

        {/* WorkspaceGrid */}
        <WorkspaceGrid
          routeSidebarTitle="路线方案侧栏（RouteSidebar）"
          routeSidebar={
            <RouteSidebar
              plans={plans}
              activePlanId={activePlan?.id ?? null}
              allocatedPointsByPlanId={allocatedPointsByPlanId}
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              searchMatches={searchMatches}
              onSelectSearchMatch={() => setActiveTab("tree")}
              onSelectPlan={setActivePlanId}
              onToggleVisibility={(id, visible) =>
                setPlans((prev) => toggleRoutePlanVisibility(prev, id, visible))
              }
              onCreatePlan={handleCreatePlan}
              onRenamePlan={(id, name) => setPlans((prev) => renameRoutePlan(prev, id, name))}
              onDuplicatePlan={(id) => {
                const next = duplicateRoutePlan(plans, id);
                setPlans(next);
                setActivePlanId(next[0]?.id ?? activePlanId);
              }}
              onDeletePlan={(id) => {
                const next = deleteRoutePlan(plans, id);
                setPlans(next);
                if (activePlanId === id) setActivePlanId(next[0]?.id ?? null);
              }}
              onCompareRoutes={() => setActiveTab("comparison")}
              maxListHeight={320}
            />
          }
          analysisTitle="方案状态摘要"
          analysisPanel={
            <div className="space-y-2 ds-type-caption">
              <div className="flex items-center justify-between">
                <span className="text-[var(--ds-text-muted)]">当前方案</span>
                <GameBadge tone="gold" size="sm">
                  {activePlan?.name ?? "无"}
                </GameBadge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--ds-text-muted)]">已用 / 预算</span>
                <span className="ds-type-numeric text-[var(--ds-text-primary)]">
                  {activeResult?.allocatedPoints ?? 0} / {activePlan?.pointBudget ?? 0} 点
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--ds-text-muted)]">预算说明</span>
                <GameBadge tone="warning" size="sm">
                  示例模板 · 非实时市价
                </GameBadge>
              </div>
            </div>
          }
          favoritesTitle="收藏面板（264px）"
          favoritesPanel={
            <FavoritesPanel framed={false} className="w-full" enableDemoTrigger maxHeight={320} />
          }
        >
          <PlannerTabs
            value={activeTab}
            onValueChange={setActiveTab}
            counts={{
              tree: routeOverlays.length,
              comparison: comparisonBundle ? 2 : 0,
              budget: 5,
            }}
            panels={{
              tree: (
                <TreeCanvasStage
                  graph={initialSampleGraph}
                  startNodeId={activePlan?.startNodeId}
                  targetNodeIds={activePlan?.targetNodeIds}
                  routes={routeOverlays}
                  showToolbar
                  showMiniMap
                  canvasHeightClassName="h-[420px]"
                />
              ),
              comparison: (
                <RouteComparisonTable
                  comparison={comparisonBundle?.comparison ?? null}
                  routeAColorSlot={comparisonBundle?.slotA}
                  routeBColorSlot={comparisonBundle?.slotB}
                  onSwapRoutes={() => setSwapComparison((prev) => !prev)}
                />
              ),
              budget: <BudgetOverview />,
            }}
          />
        </WorkspaceGrid>

        {/* Direct side-by-side preview of RouteComparisonTable & BudgetOverview */}
        <section aria-label="对比表与预算模板直览" className="space-y-4">
          <SectionHeader
            title="路线对比表与预算构建模板（ANALYSIS-001 ~ ANALYSIS-008）"
            subtitle="遵循 ADR-007 Decision D 与 AGENTS.md Rule 10，明确标注「示例模板 · 非实时市价」并允许用户自定义估价"
            badgeText="示例模板 · 非实时市价"
            icon={<LayoutGrid className="h-4 w-4" />}
          />

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <RouteComparisonTable
              comparison={comparisonBundle?.comparison ?? null}
              routeAColorSlot={comparisonBundle?.slotA}
              routeBColorSlot={comparisonBundle?.slotB}
              onSwapRoutes={() => setSwapComparison((prev) => !prev)}
            />
            <BudgetOverview />
          </div>
        </section>
      </div>
    </DesktopAppShell>
  );
}
