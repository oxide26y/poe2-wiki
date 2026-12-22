"use client";

import * as React from "react";
import { Check, Copy, Download, Sparkles, Upload } from "lucide-react";
import {
  BudgetOverview,
  DesktopAppShell,
  Dialog,
  FavoritesPanel,
  GameBadge,
  OrnateButton,
  PlannerActions,
  PlannerHeader,
  PlannerTabs,
  RouteComparisonTable,
  RouteSidebar,
  TreeCanvasStage,
  WorkspaceGrid,
  createRoutePlan,
  deleteRoutePlan,
  duplicateRoutePlan,
  editRoutePlan,
  exportRoutePlansToJson,
  importRoutePlansFromJson,
  loadRoutePlansFromStorage,
  renameRoutePlan,
  saveRoutePlansToStorage,
  toggleRoutePlanVisibility,
  type PlannerTabKey,
  type RouteColorSlot,
  type RoutePlanRecord,
  type RouteSlot,
  type TreeFocusRequest,
  type TreeRouteOverlay,
} from "@/design-system";
import { DEMO_FAVORITE_ITEMS, type FavoriteCategory } from "@/domain/favorites";
import {
  buildGraphIndex,
  comparePassiveRoutes,
  findShortestPathAStar,
  localizeAttributeLabel,
  planPassiveRoute,
  searchPassiveNodes,
  validatePassiveTreeGraph,
  type PassiveNodeKind,
  type PassiveTreeGraph,
  type RoutePlanResult,
} from "@/domain/passive-tree";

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

function buildDefaultPlansForGraph(
  graph: PassiveTreeGraph,
  isOfficial: boolean
): RoutePlanRecord[] {
  const nodeIds = new Set(graph.nodes.map((node) => node.id));
  const defaultStart =
    graph.classStarts[0]?.startNodeId ??
    graph.nodes.find((node) => node.kind === "class_start")?.id ??
    graph.nodes[0]?.id ??
    "n_start_a";

  if (isOfficial && nodeIds.has("47175")) {
    const targetsA = ["5710", "45363", "48006"].filter((id) => nodeIds.has(id));
    const targetsB = ["7721", "32416", "64327"].filter((id) => nodeIds.has(id));
    return [
      {
        id: "plan-official-a",
        name: "狂战物理主线 A",
        colorSlot: "route-a",
        visible: true,
        ascendancyId: null,
        startNodeId: "47175",
        targetNodeIds: targetsA,
        pointBudget: 24,
        benefitWeights: {},
        notes: "Warrior 起点向 Brutal / Smash / Devastation 推进",
        createdAt: SEED_TIMESTAMP,
        updatedAt: SEED_TIMESTAMP,
      },
      {
        id: "plan-official-b",
        name: "护甲格挡稳健 B",
        colorSlot: "route-b",
        visible: true,
        ascendancyId: null,
        startNodeId: "47175",
        targetNodeIds: targetsB,
        pointBudget: 24,
        benefitWeights: {},
        notes: "Warrior 起点向 Relentless / Sturdy Metal / Defender's Resolve 推进",
        createdAt: SEED_TIMESTAMP,
        updatedAt: SEED_TIMESTAMP,
      },
    ];
  }

  const fallbackTargetsA = ["n_notable_1", "n_keystone_center"].filter((id) => nodeIds.has(id));
  const fallbackTargetsB = ["n_notable_2", "n_notable_3"].filter((id) => nodeIds.has(id));

  return [
    {
      id: "plan-sample-a",
      name: "示例进攻主线 A",
      colorSlot: "route-a",
      visible: true,
      ascendancyId: null,
      startNodeId: defaultStart,
      targetNodeIds: fallbackTargetsA,
      pointBudget: 12,
      benefitWeights: {},
      notes: "SSR 初始示例路线 A",
      createdAt: SEED_TIMESTAMP,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "plan-sample-b",
      name: "示例稳健防线 B",
      colorSlot: "route-b",
      visible: true,
      ascendancyId: null,
      startNodeId: defaultStart,
      targetNodeIds: fallbackTargetsB,
      pointBudget: 12,
      benefitWeights: {},
      notes: "SSR 初始示例路线 B",
      createdAt: SEED_TIMESTAMP,
      updatedAt: SEED_TIMESTAMP,
    },
  ];
}

export interface Sprint05WorkbenchProps {
  initialSampleGraph: PassiveTreeGraph;
}

export function Sprint05Workbench({ initialSampleGraph }: Sprint05WorkbenchProps) {
  const [graph, setGraph] = React.useState<PassiveTreeGraph>(initialSampleGraph);
  const [datasetSource, setDatasetSource] = React.useState<"sample" | "official">("sample");
  const [datasetStatus, setDatasetStatus] = React.useState<"loading" | "ready" | "fallback">(
    "loading"
  );

  const [plans, setPlans] = React.useState<RoutePlanRecord[]>(() =>
    buildDefaultPlansForGraph(initialSampleGraph, false)
  );
  const [activePlanId, setActivePlanId] = React.useState<string | null>(
    () => buildDefaultPlansForGraph(initialSampleGraph, false)[0]?.id ?? null
  );
  const [activeTab, setActiveTab] = React.useState<PlannerTabKey>("tree");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [inspectedNodeId, setInspectedNodeId] = React.useState<string | null>(null);
  const [focusRequest, setFocusRequest] = React.useState<TreeFocusRequest | null>(null);
  const [swapComparison, setSwapComparison] = React.useState(false);
  const [shareCopied, setShareCopied] = React.useState(false);

  // JSON Import / Export dialogs
  const [importDialogOpen, setImportDialogOpen] = React.useState(false);
  const [importDraft, setImportDraft] = React.useState("");
  const [importError, setImportError] = React.useState<string | null>(null);
  const [exportDialogOpen, setExportDialogOpen] = React.useState(false);
  const [exportCopied, setExportCopied] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);

  const planCounterRef = React.useRef(3);

  // Load real 4,481-node official PoE2 passive tree from /api/passive-tree/official on mount
  React.useEffect(() => {
    let cancelled = false;

    async function loadOfficialTree() {
      try {
        const res = await fetch("/api/passive-tree/official");
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const raw: unknown = await res.json();
        const validated = validatePassiveTreeGraph(raw);
        if (!validated.ok) {
          throw new Error("Official passive tree failed schema validation");
        }
        if (cancelled) return;

        const officialGraph = validated.data;
        const validNodeIds = new Set(officialGraph.nodes.map((node) => node.id));
        setGraph(officialGraph);
        setDatasetSource("official");
        setDatasetStatus("ready");

        const stored = loadRoutePlansFromStorage();
        const compatibleStored = stored.plans.filter((p) => validNodeIds.has(p.startNodeId));

        if (compatibleStored.length > 0) {
          setPlans(compatibleStored);
          const nextActive =
            stored.activePlanId && compatibleStored.some((p) => p.id === stored.activePlanId)
              ? stored.activePlanId
              : compatibleStored[0].id;
          setActivePlanId(nextActive);
        } else {
          const defaults = buildDefaultPlansForGraph(officialGraph, true);
          setPlans(defaults);
          setActivePlanId(defaults[0]?.id ?? null);
        }
      } catch {
        if (!cancelled) {
          setDatasetStatus("fallback");
        }
      }
    }

    void loadOfficialTree();
    return () => {
      cancelled = true;
    };
  }, []);

  const persistPlans = React.useCallback(
    (nextPlans: RoutePlanRecord[], nextActiveId: string | null) => {
      setPlans(nextPlans);
      setActivePlanId(nextActiveId);
      if (datasetSource === "official") {
        saveRoutePlansToStorage({
          version: "1.0.0",
          activePlanId: nextActiveId,
          plans: nextPlans,
        });
      }
    },
    [datasetSource]
  );

  const graphIndex = React.useMemo(() => buildGraphIndex(graph), [graph]);

  // Compute route results for every plan on the current graph
  const planResultsById = React.useMemo(() => {
    const map = new Map<string, RoutePlanResult>();
    for (const plan of plans) {
      if (!graphIndex.nodesById.has(plan.startNodeId)) continue;
      const validTargets = plan.targetNodeIds.filter((id) => graphIndex.nodesById.has(id));
      const result = planPassiveRoute(graphIndex, {
        startNodeId: plan.startNodeId,
        targetNodeIds: validTargets,
        pointBudget: plan.pointBudget,
        benefitWeights: plan.benefitWeights,
      });
      map.set(plan.id, result);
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

  const activePlan = React.useMemo(
    () => plans.find((plan) => plan.id === activePlanId) ?? plans[0] ?? null,
    [plans, activePlanId]
  );

  const activeResult = activePlan ? (planResultsById.get(activePlan.id) ?? null) : null;

  // Build TreeRouteOverlay[] for Canvas 2D renderer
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
  }, [plans, planResultsById]);

  // Node search matches
  const searchMatches = React.useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchPassiveNodes(graph, searchQuery, 12).map((node) => ({
      id: node.id,
      name: node.name,
      kindLabel: NODE_KIND_ZH[node.kind],
    }));
  }, [graph, searchQuery]);

  const highlightedNodeIds = React.useMemo(() => {
    if (!searchQuery.trim()) return undefined;
    return new Set(searchMatches.map((m) => m.id));
  }, [searchQuery, searchMatches]);

  // A* shortest path diagnostic from active plan's start node to inspected (or first target) node
  const astarDiagnostic = React.useMemo(() => {
    if (!activePlan || !graphIndex.nodesById.has(activePlan.startNodeId)) return null;
    const probeNodeId =
      inspectedNodeId && graphIndex.nodesById.has(inspectedNodeId)
        ? inspectedNodeId
        : activePlan.targetNodeIds[0];
    if (!probeNodeId || !graphIndex.nodesById.has(probeNodeId)) return null;
    const goalNode = graphIndex.nodesById.get(probeNodeId);
    const result = findShortestPathAStar(graphIndex, activePlan.startNodeId, probeNodeId);
    return {
      goalName: goalNode?.name ?? probeNodeId,
      result,
    };
  }, [activePlan, graphIndex, inspectedNodeId]);

  // Compare first two plans (or visible plans) using real comparePassiveRoutes
  const comparisonBundle = React.useMemo(() => {
    if (plans.length < 2) return null;
    const visiblePlans = plans.filter((p) => p.visible);
    const pairSource = visiblePlans.length >= 2 ? visiblePlans : plans;
    const first = swapComparison ? pairSource[1] : pairSource[0];
    const second = swapComparison ? pairSource[0] : pairSource[1];
    if (!first || !second) return null;
    const resultA = planResultsById.get(first.id);
    const resultB = planResultsById.get(second.id);
    if (!resultA || !resultB) return null;

    return {
      comparison: comparePassiveRoutes(first.name, resultA, second.name, resultB),
      slotA: first.colorSlot,
      slotB: second.colorSlot,
    };
  }, [plans, planResultsById, swapComparison]);

  const exportJsonText = React.useMemo(
    () => exportRoutePlansToJson(plans, activePlan?.id ?? null),
    [activePlan, plans]
  );

  // Plan CRUD handlers
  function handleCreatePlan() {
    const startNodeId =
      activePlan?.startNodeId ?? graph.classStarts[0]?.startNodeId ?? graph.nodes[0]?.id ?? "47175";
    const candidateTarget = graph.nodes.find(
      (node) =>
        (node.kind === "notable" || node.kind === "keystone") &&
        node.id !== startNodeId &&
        !(activePlan?.targetNodeIds.includes(node.id) ?? false)
    );
    const planNum = planCounterRef.current;
    planCounterRef.current += 1;

    const nextPlans = createRoutePlan(plans, {
      name: `自定义方案 ${planNum}`,
      startNodeId,
      targetNodeIds: candidateTarget ? [candidateTarget.id] : [],
      pointBudget: 24,
      visible: true,
    });
    const created = nextPlans[0];
    persistPlans(nextPlans, created?.id ?? activePlanId);
    setStatusMessage(`已新建方案「${created?.name ?? "自定义方案"}」`);
  }

  function handleSelectPlan(id: string) {
    persistPlans(plans, id);
  }

  function handleToggleVisibility(id: string, visible: boolean) {
    const nextPlans = toggleRoutePlanVisibility(plans, id, visible);
    persistPlans(nextPlans, activePlanId);
  }

  function handleRenamePlan(id: string, nextName: string) {
    const nextPlans = renameRoutePlan(plans, id, nextName);
    persistPlans(nextPlans, activePlanId);
  }

  function handleDuplicatePlan(id: string) {
    const nextPlans = duplicateRoutePlan(plans, id);
    const created = nextPlans[0];
    persistPlans(nextPlans, created?.id ?? activePlanId);
  }

  function handleDeletePlan(id: string) {
    const nextPlans = deleteRoutePlan(plans, id);
    const nextActive = activePlanId === id ? (nextPlans[0]?.id ?? null) : activePlanId;
    persistPlans(nextPlans, nextActive);
  }

  function handleResetPlans() {
    const defaults = buildDefaultPlansForGraph(graph, datasetSource === "official");
    persistPlans(defaults, defaults[0]?.id ?? null);
    setStatusMessage("已恢复默认路线方案");
  }

  function handleToggleTargetNode(nodeId: string) {
    if (!activePlan || nodeId === activePlan.startNodeId) return;
    const exists = activePlan.targetNodeIds.includes(nodeId);
    const nextTargets = exists
      ? activePlan.targetNodeIds.filter((id) => id !== nodeId)
      : [...activePlan.targetNodeIds, nodeId];
    const nextPlans = editRoutePlan(plans, activePlan.id, {
      targetNodeIds: nextTargets,
    });
    persistPlans(nextPlans, activePlan.id);
  }

  function handleSelectSearchMatch(nodeId: string) {
    setInspectedNodeId(nodeId);
    setFocusRequest((prev) => ({ nodeId, seq: (prev?.seq ?? 0) + 1 }));
    setActiveTab("tree");
  }

  function handleShare() {
    if (typeof navigator !== "undefined" && navigator.clipboard && typeof window !== "undefined") {
      void navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setShareCopied(true);
    setStatusMessage("已复制当前工作台链接");
    window.setTimeout(() => setShareCopied(false), 1800);
  }

  function handleApplyImport() {
    const parsed = importRoutePlansFromJson(importDraft);
    if (!parsed.ok) {
      setImportError(parsed.error);
      return;
    }
    setImportError(null);
    persistPlans(parsed.data.plans, parsed.data.activePlanId);
    setImportDialogOpen(false);
    setImportDraft("");
    setStatusMessage(`已导入 ${parsed.data.plans.length} 个路线方案`);
  }

  function handleCopyExportJson() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(exportJsonText).catch(() => {});
    }
    setExportCopied(true);
    window.setTimeout(() => setExportCopied(false), 1800);
  }

  function handleDownloadExportJson() {
    if (typeof window === "undefined") return;
    const blob = new Blob([exportJsonText], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "poe2-passive-routes.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  const handleAddFavoriteItem = React.useCallback(
    (category: FavoriteCategory) => {
      if (category === "passivePlans" && activePlan) {
        return {
          id: `fav-plan-${activePlan.id}`,
          title: activePlan.name,
          className: "Warrior",
          pointCount: activeResult?.allocatedPoints ?? 0,
          targetCount: activePlan.targetNodeIds.length,
          routeColorSlot: activePlan.colorSlot,
        };
      }
      return DEMO_FAVORITE_ITEMS[category][0];
    },
    [activePlan, activeResult]
  );

  const datasetBadgeLabel =
    datasetSource === "official"
      ? `PoE2 ${graph.metadata.gameVersion} · ${graph.nodes.length.toLocaleString("en-US")} 节点`
      : `示例图预览 · 加载官方树中`;

  const inspectedNode = inspectedNodeId
    ? (graphIndex.nodesById.get(inspectedNodeId) ?? null)
    : null;

  const analysisPanelContent = (
    <div className="space-y-3 min-w-0">
      <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-2.5 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="ds-type-caption text-[var(--ds-text-muted)]">当前方案状态</span>
          <GameBadge
            tone={
              !activeResult?.reachable ? "danger" : activeResult.overBudget ? "warning" : "success"
            }
            size="sm"
          >
            {!activeResult?.reachable ? "不可达" : activeResult.overBudget ? "超出预算" : "可行"}
          </GameBadge>
        </div>
        <div className="ds-type-small font-semibold text-[var(--ds-gold-bright)] truncate">
          {activePlan?.name ?? "未选择方案"}
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1 ds-type-caption">
          <div>
            <div className="text-[var(--ds-text-muted)]">已用点数</div>
            <div className="ds-type-numeric font-semibold text-[var(--ds-text-primary)]">
              {activeResult?.allocatedPoints ?? 0}
              {activePlan?.pointBudget !== null && activePlan?.pointBudget !== undefined
                ? ` / ${activePlan.pointBudget}`
                : ""}
            </div>
          </div>
          <div>
            <div className="text-[var(--ds-text-muted)]">目标节点</div>
            <div className="ds-type-numeric font-semibold text-[var(--ds-text-primary)]">
              {activePlan?.targetNodeIds.length ?? 0}
            </div>
          </div>
        </div>
      </div>

      {astarDiagnostic ? (
        <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-arcane-border)] bg-[var(--ds-bg-card)] p-2.5 space-y-1">
          <div className="flex items-center gap-1.5 ds-type-caption text-[var(--ds-cyan-glow)]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>A* 最短路径诊断（ALG-004）</span>
          </div>
          <div className="ds-type-caption text-[var(--ds-text-secondary)] truncate">
            终点：{astarDiagnostic.goalName}
          </div>
          <div className="flex flex-wrap items-center gap-2 ds-type-caption ds-type-numeric text-[var(--ds-text-muted)]">
            <span>步数 {Math.max(0, astarDiagnostic.result.selectedNodeIds.length - 1)}</span>
            <span>·</span>
            <span>扩展 {astarDiagnostic.result.expandedCount}</span>
            <span>·</span>
            <span>
              {datasetSource === "official"
                ? `${astarDiagnostic.result.elapsedMs.toFixed(1)} ms`
                : `权重 ${astarDiagnostic.result.totalEdgeWeight.toFixed(1)}`}
            </span>
          </div>
        </div>
      ) : null}

      {inspectedNode ? (
        <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-card)] p-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="ds-type-small font-medium text-[var(--ds-gold-bright)] truncate">
              {inspectedNode.name}
            </span>
            <GameBadge tone="neutral" size="sm">
              {NODE_KIND_ZH[inspectedNode.kind]}
            </GameBadge>
          </div>
          {inspectedNode.description ? (
            <p className="ds-type-caption text-[var(--ds-text-secondary)] line-clamp-3">
              {inspectedNode.description}
            </p>
          ) : null}
          {activePlan && inspectedNode.id !== activePlan.startNodeId ? (
            <OrnateButton
              variant="secondary"
              size="xs"
              className="w-full"
              onClick={() => handleToggleTargetNode(inspectedNode.id)}
            >
              {activePlan.targetNodeIds.includes(inspectedNode.id)
                ? "从当前方案移除目标"
                : "加入当前方案目标"}
            </OrnateButton>
          ) : null}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <div className="ds-type-caption font-medium text-[var(--ds-text-secondary)]">
          路线属性汇总（Top 8）
        </div>
        {activeResult && activeResult.attributeSummary.length > 0 ? (
          <ul className="space-y-1">
            {activeResult.attributeSummary.slice(0, 8).map((attr) => (
              <li
                key={attr.key}
                className="flex items-center justify-between gap-2 rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-input)] px-2 py-1 ds-type-caption"
              >
                <span className="truncate text-[var(--ds-text-secondary)]">
                  {localizeAttributeLabel(attr.key, attr.label)}
                </span>
                <span className="shrink-0 ds-type-numeric font-medium text-[var(--ds-gold-bright)]">
                  +{attr.totalValue}
                  {attr.unit ?? ""}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ds-type-caption text-[var(--ds-text-muted)]">
            选择目标节点后将在此聚合属性收益。
          </p>
        )}
      </div>
    </div>
  );

  return (
    <DesktopAppShell
      activeHref="/passive-tree"
      maxWidth="2560"
      headerProps={{
        badgeText: datasetSource === "official" ? `PoE2 ${graph.metadata.gameVersion}` : "预览",
        searchProps: {
          placeholder: "搜索 PoE2 资料、天赋节点与升华...",
        },
      }}
      footerProps={{
        versionLabel: `Sprint 05 · Web PC V1.0 Workbench · ${graph.nodes.length.toLocaleString("en-US")} 节点`,
      }}
    >
      <div data-testid="sprint-05-workbench" className="min-w-0 space-y-4">
        <div data-testid="planner-header">
          <PlannerHeader
            title="天赋路线规划工作台"
            subtitle="HTML5 Canvas 2D 官方 PoE2 天赋树渲染 · 多路线同屏叠加对比 · A* 路径诊断 · 本地收藏持久化"
            datasetVersion={datasetBadgeLabel}
            activePlanName={activePlan?.name ?? null}
            allocatedPoints={activeResult?.allocatedPoints}
            pointBudget={activePlan?.pointBudget ?? null}
            actions={
              <PlannerActions
                onCreatePlan={handleCreatePlan}
                onImportJson={() => {
                  setImportError(null);
                  setImportDialogOpen(true);
                }}
                onExportJson={() => setExportDialogOpen(true)}
                onExportSummary={() => setExportDialogOpen(true)}
                onResetPlans={handleResetPlans}
                onShare={handleShare}
                shareCopied={shareCopied}
                disableExport={plans.length === 0}
                disableShare={plans.length === 0}
              />
            }
          />
        </div>

        {statusMessage ? (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-card)] px-3 py-1.5 ds-type-caption text-[var(--ds-gold-bright)]"
          >
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-[var(--ds-text-muted)] hover:text-[var(--ds-text-primary)]"
            >
              关闭
            </button>
          </div>
        ) : null}

        <WorkspaceGrid
          routeSidebarTitle="路线方案管理"
          routeSidebar={
            <div data-testid="route-sidebar" className="min-w-0">
              <RouteSidebar
                plans={plans}
                activePlanId={activePlan?.id ?? null}
                allocatedPointsByPlanId={allocatedPointsByPlanId}
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
                searchMatches={searchMatches}
                onSelectSearchMatch={handleSelectSearchMatch}
                onSelectPlan={handleSelectPlan}
                onToggleVisibility={handleToggleVisibility}
                onCreatePlan={handleCreatePlan}
                onRenamePlan={handleRenamePlan}
                onDuplicatePlan={handleDuplicatePlan}
                onDeletePlan={handleDeletePlan}
                onCompareRoutes={() => setActiveTab("comparison")}
                maxListHeight={360}
              />
            </div>
          }
          analysisTitle="路线属性与 A* 诊断"
          analysisPanel={analysisPanelContent}
          favoritesTitle="收藏与构筑库"
          favoritesPanel={
            <FavoritesPanel
              framed={false}
              className="w-full"
              enableDemoTrigger
              onAddItem={handleAddFavoriteItem}
              maxHeight={360}
            />
          }
          toolbarEnd={
            <div className="flex flex-wrap items-center gap-2">
              <GameBadge tone={datasetStatus === "ready" ? "success" : "gold"} size="sm">
                {datasetStatus === "ready"
                  ? `官方主树已就绪（${graph.nodes.length.toLocaleString("en-US")} 节点 / ${graph.edges.length.toLocaleString("en-US")} 连线）`
                  : datasetStatus === "loading"
                    ? "正在加载官方 4,481 节点主树..."
                    : "当前使用内置示例图"}
              </GameBadge>
            </div>
          }
        >
          <div className="min-w-0">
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
                  <div className="min-w-0 space-y-2">
                    <TreeCanvasStage
                      graph={graph}
                      startNodeId={activePlan?.startNodeId}
                      targetNodeIds={activePlan?.targetNodeIds}
                      routes={routeOverlays}
                      highlightedNodeIds={highlightedNodeIds}
                      inspectedNodeId={inspectedNodeId}
                      focusRequest={focusRequest}
                      showToolbar
                      showMiniMap
                      onSelectNode={(nodeId) => setInspectedNodeId(nodeId)}
                      onToggleTarget={handleToggleTargetNode}
                      canvasHeightClassName="h-[440px] sm:h-[500px] lg:h-[580px]"
                    />
                  </div>
                ),
                comparison: (
                  <div data-testid="route-comparison-table" className="min-w-0">
                    <RouteComparisonTable
                      comparison={comparisonBundle?.comparison ?? null}
                      routeAColorSlot={comparisonBundle?.slotA}
                      routeBColorSlot={comparisonBundle?.slotB}
                      onSwapRoutes={() => setSwapComparison((prev) => !prev)}
                    />
                  </div>
                ),
                budget: (
                  <div data-testid="budget-overview" className="min-w-0">
                    <BudgetOverview />
                  </div>
                ),
              }}
            />
          </div>
        </WorkspaceGrid>
      </div>

      {/* JSON Import Dialog */}
      <Dialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        title="导入 JSON 路线方案"
        description="粘贴通过「导出 JSON 方案」生成的标准 JSON 内容，系统将执行 Zod Schema 校验。"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <OrnateButton variant="ghost" size="sm" onClick={() => setImportDialogOpen(false)}>
              取消
            </OrnateButton>
            <OrnateButton
              variant="primary"
              size="sm"
              leftIcon={<Upload className="h-3.5 w-3.5" />}
              onClick={handleApplyImport}
            >
              校验并导入
            </OrnateButton>
          </div>
        }
      >
        <div className="space-y-2">
          <textarea
            value={importDraft}
            onChange={(e) => {
              setImportDraft(e.target.value);
              setImportError(null);
            }}
            rows={8}
            placeholder='{"version":"1.0.0","activePlanId":"...","plans":[...]}'
            aria-label="导入 JSON 内容"
            className="w-full rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-input)] p-2.5 font-mono text-xs text-[var(--ds-text-primary)] placeholder:text-[var(--ds-text-muted)] focus:border-[var(--ds-gold-primary)] focus:outline-none"
          />
          {importError ? (
            <p role="alert" className="ds-type-caption text-[var(--ds-danger)]">
              {importError}
            </p>
          ) : null}
        </div>
      </Dialog>

      {/* JSON Export Dialog */}
      <Dialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        title="导出 JSON 路线方案"
        description="可复制或下载当前工作台的全部路线方案配置。"
        size="md"
        footer={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <OrnateButton
              variant="secondary"
              size="sm"
              leftIcon={
                exportCopied ? (
                  <Check className="h-3.5 w-3.5 text-[var(--ds-success)]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )
              }
              onClick={handleCopyExportJson}
            >
              {exportCopied ? "已复制" : "复制 JSON"}
            </OrnateButton>
            <OrnateButton
              variant="primary"
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={handleDownloadExportJson}
            >
              下载文件
            </OrnateButton>
          </div>
        }
      >
        <pre className="max-h-72 overflow-auto rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-input)] p-3 font-mono text-xs text-[var(--ds-text-secondary)] ds-scrollbar">
          {exportJsonText}
        </pre>
      </Dialog>
    </DesktopAppShell>
  );
}
