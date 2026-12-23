"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, Check, Compass, Copy, Download, GitFork, Sparkles, Upload } from "lucide-react";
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
import { WIKI_CATEGORIES, WIKI_CATEGORY_LABELS, type WikiCategory } from "@/domain/wiki";
import type { HomeArticlePreview } from "@/features/home/home-article-tabs";
import {
  Dialog,
  GameBadge,
  GameTabs,
  OrnateButton,
  OrnatePanel,
  Tag,
  type GameTabItem,
} from "../components";
import { FavoritesPanel } from "../favorites";
import { DesktopAppShell, WorkspaceGrid } from "../layout";
import {
  BudgetOverview,
  PlannerActions,
  PlannerHeader,
  PlannerTabs,
  RouteComparisonTable,
  RouteSidebar,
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
} from "../planner";
import {
  TreeCanvasStage,
  type RouteSlot,
  type TreeFocusRequest,
  type TreeRouteOverlay,
} from "../tree";
import { DatabaseEntryGrid } from "./database-entry-grid";
import { FeaturedBuildBanner } from "./featured-build-banner";
import { SeasonHeroBanner } from "./season-hero-banner";
import { SectionHeader } from "./section-header";

export interface WebHomepageStats {
  nodeCount: number;
  edgeCount: number;
  classCount: number;
  ascendancyCount: number;
  ascendancyNodeCount: number;
  skillCount: number;
  itemCount: number;
  articleCount: number;
}

export interface WebHomepageProps {
  gameVersion: string;
  stats: WebHomepageStats;
  articles: HomeArticlePreview[];
  sampleGraph?: PassiveTreeGraph;
  previewMode?: boolean;
  embedded?: boolean;
}

const NODE_KIND_ZH: Record<PassiveNodeKind, string> = {
  class_start: "职业起点",
  keystone: "基石天赋",
  notable: "核心天赋",
  mastery: "专精节点",
  jewel_socket: "珠宝插槽",
  small: "小型天赋",
};

const SEED_TIMESTAMP = "2026-12-22T00:00:00.000Z";

const FALLBACK_SAMPLE_GRAPH: PassiveTreeGraph = {
  metadata: {
    schemaVersion: "1.0.0",
    gameVersion: "SAMPLE-UNVERIFIED",
    dataRevision: 1,
    updatedAt: "2026-12-22",
    status: "sample",
    isSample: true,
    sources: [{ name: "Embedded Fallback Sample Graph" }],
    disclaimer: "示例数据（非真实游戏数据）",
  },
  classStarts: [
    {
      classId: "sample_vanguard",
      name: "示例起点",
      startNodeId: "n_start_a",
    },
  ],
  nodes: [
    {
      id: "n_start_a",
      name: "起点节点 A",
      kind: "class_start",
      position: { x: -160, y: 0 },
      cost: 0,
      attributes: [],
      tags: ["sample", "start"],
      classId: "sample_vanguard",
    },
    {
      id: "n_notable_1",
      name: "示例核心天赋 A",
      kind: "notable",
      position: { x: 0, y: -80 },
      cost: 1,
      attributes: [{ key: "sample_damage", label: "示例伤害", value: 18, unit: "%" }],
      tags: ["sample", "notable"],
    },
    {
      id: "n_notable_2",
      name: "示例核心天赋 B",
      kind: "notable",
      position: { x: 0, y: 80 },
      cost: 1,
      attributes: [{ key: "sample_armour", label: "示例护甲", value: 24, unit: "%" }],
      tags: ["sample", "notable"],
    },
    {
      id: "n_keystone_center",
      name: "示例基石节点",
      kind: "keystone",
      position: { x: 160, y: 0 },
      cost: 1,
      attributes: [{ key: "sample_es", label: "示例护盾", value: 30, unit: "%" }],
      tags: ["sample", "keystone"],
    },
  ],
  edges: [
    { from: "n_start_a", to: "n_notable_1", bidirectional: true, weight: 1 },
    { from: "n_start_a", to: "n_notable_2", bidirectional: true, weight: 1 },
    { from: "n_notable_1", to: "n_keystone_center", bidirectional: true, weight: 1 },
    { from: "n_notable_2", to: "n_keystone_center", bidirectional: true, weight: 1 },
  ],
};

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

const HOT_PLANNER_LINKS = [
  {
    title: "狂热誓言 Zealot's Oath",
    sub: "主树基石 #52 · 过量生命再生转护盾",
    href: "/passive-tree?node=52",
    dotColor: "var(--ds-route-a)",
  },
  {
    title: "异灵之体 Chaos Inoculation",
    sub: "主树基石 #56349 · 免疫混沌与流血",
    href: "/passive-tree?node=56349",
    dotColor: "var(--ds-route-b)",
  },
  {
    title: "泰坦升华天赋盘 (Titan)",
    sub: "战士升华 Warrior1 · 碎颅重击体系",
    href: "/passive-tree?asc=Warrior1",
    dotColor: "var(--ds-route-c)",
  },
  {
    title: "时空术士 (Chronomancer)",
    sub: "魔巫升华 Sorceress2 · 冷却与时停",
    href: "/passive-tree?asc=Sorceress2",
    dotColor: "var(--ds-route-d)",
  },
] as const;

/** HOME-010: Complete responsive Web PC + Mobile Web Homepage with embedded Sprint 05 Passive Tree Workbench. */
export function WebHomepage({
  gameVersion,
  stats,
  articles,
  sampleGraph,
  previewMode = false,
  embedded = false,
}: WebHomepageProps) {
  const initialGraph = sampleGraph ?? FALLBACK_SAMPLE_GRAPH;

  // Embedded Passive Tree Workbench state
  const [graph, setGraph] = useState<PassiveTreeGraph>(initialGraph);
  const [datasetSource, setDatasetSource] = useState<"sample" | "official">("sample");
  const [datasetStatus, setDatasetStatus] = useState<"loading" | "ready" | "fallback">("loading");

  const [plans, setPlans] = useState<RoutePlanRecord[]>(() =>
    buildDefaultPlansForGraph(initialGraph, false)
  );
  const [activePlanId, setActivePlanId] = useState<string | null>(
    () => buildDefaultPlansForGraph(initialGraph, false)[0]?.id ?? null
  );
  const [activeTab, setActiveTab] = useState<PlannerTabKey>("tree");
  const [searchQuery, setSearchQuery] = useState("");
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState<TreeFocusRequest | null>(null);
  const [swapComparison, setSwapComparison] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [analysisWidth, setAnalysisWidth] = useState(256);

  // JSON Import / Export dialogs
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importDraft, setImportDraft] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportCopied, setExportCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const planCounterRef = useRef(3);

  // Categorized mechanism articles state
  const [activeCategory, setActiveCategory] = useState<"all" | WikiCategory>("all");

  // Hydrate real 4,481-node official PoE2 passive tree from /api/passive-tree/official on mount
  useEffect(() => {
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

  const persistPlans = useCallback(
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

  const graphIndex = useMemo(() => buildGraphIndex(graph), [graph]);

  const planResultsById = useMemo(() => {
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

  const allocatedPointsByPlanId = useMemo(() => {
    const record: Record<string, number> = {};
    for (const [planId, result] of planResultsById.entries()) {
      record[planId] = result.allocatedPoints;
    }
    return record;
  }, [planResultsById]);

  const activePlan = useMemo(
    () => plans.find((plan) => plan.id === activePlanId) ?? plans[0] ?? null,
    [plans, activePlanId]
  );

  const activeResult = activePlan ? (planResultsById.get(activePlan.id) ?? null) : null;

  const routeOverlays = useMemo<TreeRouteOverlay[]>(() => {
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

  const searchMatches = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchPassiveNodes(graph, searchQuery, 12).map((node) => ({
      id: node.id,
      name: node.name,
      kindLabel: NODE_KIND_ZH[node.kind],
    }));
  }, [graph, searchQuery]);

  const highlightedNodeIds = useMemo(() => {
    if (!searchQuery.trim()) return undefined;
    return new Set(searchMatches.map((m) => m.id));
  }, [searchQuery, searchMatches]);

  const astarDiagnostic = useMemo(() => {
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

  const comparisonBundle = useMemo(() => {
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

  const exportJsonText = useMemo(
    () => exportRoutePlansToJson(plans, activePlan?.id ?? null),
    [activePlan, plans]
  );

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

  const handleAddFavoriteItem = useCallback(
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

  const tabItems: GameTabItem[] = useMemo(() => {
    const counts = new Map<WikiCategory, number>();
    for (const article of articles) {
      counts.set(article.category, (counts.get(article.category) ?? 0) + 1);
    }
    return [
      { value: "all", label: "全部词条", count: articles.length },
      ...WIKI_CATEGORIES.filter((cat) => (counts.get(cat) ?? 0) > 0).map((cat) => ({
        value: cat,
        label: WIKI_CATEGORY_LABELS[cat],
        count: counts.get(cat) ?? 0,
      })),
    ];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    if (activeCategory === "all") return articles;
    return articles.filter((article) => article.category === activeCategory);
  }, [activeCategory, articles]);

  const statsLine = `${stats.nodeCount.toLocaleString()} 天赋节点 · ${stats.classCount} 职业 / ${stats.ascendancyCount} 升华 · ${stats.skillCount.toLocaleString()} 技能 · ${stats.itemCount.toLocaleString()} 装备`;

  const datasetBadgeLabel =
    datasetSource === "official"
      ? `PoE2 ${graph.metadata.gameVersion} · ${graph.nodes.length.toLocaleString("en-US")} 节点`
      : `示例图预览 · 加载官方树中`;

  const inspectedNode = inspectedNodeId
    ? (graphIndex.nodesById.get(inspectedNodeId) ?? null)
    : null;

  const analysisPanelContent = (
    <div className="min-w-0 space-y-3">
      <div className="space-y-1.5 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-2.5">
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
        <div className="ds-type-small truncate font-semibold text-[var(--ds-gold-bright)]">
          {activePlan?.name ?? "未选择方案"}
        </div>
        <div className="ds-type-caption grid grid-cols-2 gap-2 pt-1">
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
        <div className="space-y-1 rounded-[var(--ds-radius-sm)] border border-[var(--ds-arcane-border)] bg-[var(--ds-bg-card)] p-2.5">
          <div className="ds-type-caption flex items-center gap-1.5 text-[var(--ds-cyan-glow)]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>A* 最短路径诊断（ALG-004）</span>
          </div>
          <div className="ds-type-caption truncate text-[var(--ds-text-secondary)]">
            终点：{astarDiagnostic.goalName}
          </div>
          <div className="ds-type-caption ds-type-numeric flex flex-wrap items-center gap-2 text-[var(--ds-text-muted)]">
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
        <div className="space-y-1.5 rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-card)] p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="ds-type-small truncate font-medium text-[var(--ds-gold-bright)]">
              {inspectedNode.name}
            </span>
            <GameBadge tone="neutral" size="sm">
              {NODE_KIND_ZH[inspectedNode.kind]}
            </GameBadge>
          </div>
          {inspectedNode.description ? (
            <p className="ds-type-caption line-clamp-3 text-[var(--ds-text-secondary)]">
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
                className="ds-type-caption flex items-center justify-between gap-2 rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-input)] px-2 py-1"
              >
                <span className="truncate text-[var(--ds-text-secondary)]">
                  {localizeAttributeLabel(attr.key, attr.label)}
                </span>
                <span className="ds-type-numeric shrink-0 font-medium text-[var(--ds-gold-bright)]">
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

  const content = (
    <div className="flex flex-col gap-5">
      {/* Tier 1 (HOME-001..003): Season / Version Hero Banner */}
      <div data-testid="home-quick-nav">
        <div data-testid="home-001">
          <SeasonHeroBanner
            badgeLabel={`PoE2 ${gameVersion} 官方导出已核实`}
            title="星界工作台 · 中文百科与构筑门户"
            subtitle={`面向 PC 桌面浏览器与移动 Web 的统一资料库，完整覆盖 ${stats.nodeCount.toLocaleString()} 个主树节点、${stats.ascendancyCount} 支升华（${stats.ascendancyNodeCount} 节点）、全量技能宝石与装备暗金词缀。`}
            statsSummary={statsLine}
            ctaLabel="进入天赋树规划器"
            ctaHref="/passive-tree"
            quickLinks={[
              { label: "机制百科", href: "/mechanics", badge: `${stats.articleCount}` },
              {
                label: "技能宝石",
                href: "/skills",
                badge: `${stats.skillCount.toLocaleString()}`,
              },
              { label: "装备暗金", href: "/items", badge: `${stats.itemCount.toLocaleString()}` },
              { label: "职业升华", href: "/classes", badge: `${stats.classCount}` },
            ]}
          />
        </div>
      </div>

      {/* Tier 2 (HOME-004..005): 3-Column Illustrated Database Entry Grid */}
      <div data-testid="home-topic-grid">
        <div data-testid="home-004">
          <DatabaseEntryGrid
            items={[
              {
                title: "技能数据库",
                description: "主动技能、辅助宝石、标签检索与技能链精力消耗模拟",
                href: "/skills",
                countLabel: `${stats.skillCount.toLocaleString()} 宝石`,
                badgeTone: "cyan",
                artworkSrc: "/assets/home/entry-skills-art.jpg",
                artworkAlt: "技能宝石与闪电法术能量插画",
              },
              {
                title: "装备数据库",
                description: "武器防具基底、属性门槛、词缀与传奇暗金图鉴",
                href: "/items",
                countLabel: `${stats.itemCount.toLocaleString()} 物品`,
                badgeTone: "gold",
                artworkSrc: "/assets/home/entry-items-art.jpg",
                artworkAlt: "流放之路 2 古典流金头盔暗金装备插画",
              },
              {
                title: "百科与职业全书",
                description: "护盾护甲、异常公式、受击回馈及 12 基础职业升华分支",
                href: "/mechanics",
                countLabel: `${stats.articleCount} 词条 · ${stats.classCount} 职业`,
                badgeTone: "arcane",
                artworkSrc: "/assets/home/entry-wiki-art.jpg",
                artworkAlt: "古老暗金机制典籍与星象符文插画",
              },
            ]}
          />
        </div>
      </div>

      {/* Tier 3 (HOME-006..008): Featured Build / Ascendancy Banner */}
      <div data-testid="home-006">
        <FeaturedBuildBanner
          badgeLabel="构筑示例 · 官方升华路线"
          title="魔巫 Sorceress · 风暴编织者（Stormweaver）法术构筑导览"
          description="结合官方 PoE2 升华天赋盘与主树基石「狂热誓言 Zealot's Oath (#52) / 异灵之体 CI (#56349)」，可直接跳转到交互画布检验最优连接路线，非虚构交易行推荐。"
          tags={[
            { label: "Sorceress · 魔巫", tone: "arcane", active: true },
            { label: "元素 / 法术", tone: "cyan" },
            { label: "能量护盾 ES", tone: "gold" },
            { label: "官方数据集已核实", tone: "default" },
          ]}
          ctaLabel="打开升华天赋盘"
          ctaHref="/passive-tree?asc=Sorceress1"
          secondaryLabel="查看魔巫职业页"
          secondaryHref="/classes/sorceress"
        />
      </div>

      {/* Tier 4 (HOME-009 + Embedded Sprint 05 Interactive Passive Tree Workbench) */}
      <section aria-label="天赋路线规划工作台" className="min-w-0 space-y-4">
        <div data-testid="home-009">
          <SectionHeader
            title="天赋路线规划工作台"
            subtitle={`内嵌 ${stats.nodeCount.toLocaleString()} 官方节点 Canvas 2D 画布 · 多路线叠加对比 · A* 路径诊断 · 本地收藏持久化`}
            badgeText={`PoE2 ${gameVersion}`}
            icon={<Compass className="h-4 w-4" />}
            moreHref="/passive-tree"
            moreLabel="全屏规划器"
          />
        </div>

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
            className="ds-type-caption flex flex-wrap items-center justify-between gap-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-card)] px-3 py-1.5 text-[var(--ds-gold-bright)]"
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
          analysisWidth={analysisWidth}
          onAnalysisWidthChange={setAnalysisWidth}
          analysisPanel={analysisPanelContent}
          favoritesTitle="图鉴与工具收藏夹"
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
                      canvasHeightClassName="h-[440px] sm:h-[500px] lg:h-[560px]"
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
      </section>

      {/* Compact Categorized Mechanism Articles + Official Quick Links & Verified Stats */}
      <section aria-label="核心机制百科与官方数据核验" className="min-w-0">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <OrnatePanel
              title="核心机制与防御指南"
              subtitle={`已核实 ${stats.articleCount} 篇机制词条（草稿严格不公开）· 支持双语检索与天赋树深链`}
              padding="md"
              headerActions={
                <Link href="/search">
                  <OrnateButton variant="ghost" size="xs">
                    全站检索
                  </OrnateButton>
                </Link>
              }
            >
              <div className="space-y-4">
                <GameTabs
                  items={tabItems}
                  value={activeCategory}
                  onValueChange={(val) => setActiveCategory(val as "all" | WikiCategory)}
                  tone="cyan"
                  ariaLabel="机制词条分类标签"
                  tabTestIdPrefix="home-category-tab"
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {filteredArticles.map((article) => (
                    <Link
                      key={article.id}
                      href={`/wiki/${article.id}`}
                      data-testid={`home-article-card-${article.id}`}
                      className="group flex flex-col justify-between gap-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3.5 transition-colors hover:border-[var(--ds-gold-primary)] hover:bg-[var(--ds-bg-elevated)]"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="ds-type-card truncate text-[var(--ds-text-primary)] group-hover:text-[var(--ds-gold-bright)]">
                              {article.title}
                            </h3>
                            {article.englishTitle ? (
                              <p className="ds-type-caption truncate text-[var(--ds-text-muted)]">
                                {article.englishTitle}
                              </p>
                            ) : null}
                          </div>
                          <GameBadge tone="gold" size="sm">
                            {WIKI_CATEGORY_LABELS[article.category]}
                          </GameBadge>
                        </div>
                        <p className="ds-type-caption line-clamp-2 text-[var(--ds-text-secondary)]">
                          {article.summary}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ds-border-subtle)] pt-2">
                        <div className="flex flex-wrap gap-1">
                          {article.tags.slice(0, 3).map((t) => (
                            <Tag key={t}>{t}</Tag>
                          ))}
                        </div>
                        <span className="ds-type-caption text-[var(--ds-gold-muted)]">
                          {article.gameVersion}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </OrnatePanel>
          </div>

          <div className="flex min-w-0 flex-col gap-4 lg:col-span-4">
            <OrnatePanel title="官方基石与升华直达" padding="sm">
              <div data-testid="home-hot-links" className="flex flex-col gap-2">
                {HOT_PLANNER_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex flex-col gap-1 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-2.5 transition-colors hover:border-[var(--ds-gold-border)] hover:bg-[var(--ds-bg-hover)]"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.dotColor }}
                      />
                      <span className="ds-type-small truncate font-medium text-[var(--ds-text-primary)] group-hover:text-[var(--ds-gold-bright)]">
                        {item.title}
                      </span>
                    </div>
                    <span className="ds-type-caption text-[var(--ds-text-muted)]">{item.sub}</span>
                  </Link>
                ))}
              </div>
            </OrnatePanel>

            <OrnatePanel title="官方数据核验摘要" padding="sm">
              <div data-testid="home-notice-board" className="flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-[var(--ds-border-subtle)] pb-2">
                  <span className="ds-type-caption text-[var(--ds-text-muted)]">游戏版本</span>
                  <GameBadge tone="gold" size="sm">
                    PoE2 {gameVersion}
                  </GameBadge>
                </div>
                <div className="flex flex-col gap-2 text-xs">
                  <div className="flex justify-between text-[var(--ds-text-secondary)]">
                    <span>主天赋树节点</span>
                    <span className="ds-type-numeric text-[var(--ds-gold-bright)]">
                      {stats.nodeCount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-[var(--ds-text-secondary)]">
                    <span>天赋连接边</span>
                    <span className="ds-type-numeric text-[var(--ds-route-a)]">
                      {stats.edgeCount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-[var(--ds-text-secondary)]">
                    <span>职业 / 升华</span>
                    <span className="ds-type-numeric text-[var(--ds-route-b)]">
                      {stats.classCount} / {stats.ascendancyCount}
                    </span>
                  </div>
                  <div className="flex justify-between text-[var(--ds-text-secondary)]">
                    <span>技能 / 装备</span>
                    <span className="ds-type-numeric text-[var(--ds-route-c)]">
                      {stats.skillCount.toLocaleString()} / {stats.itemCount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-[var(--ds-text-secondary)]">
                    <span>公开机制词条</span>
                    <span className="ds-type-numeric text-[var(--ds-success)]">
                      {stats.articleCount}
                    </span>
                  </div>
                </div>
                <p className="ds-type-caption border-t border-[var(--ds-border-subtle)] pt-2 text-[var(--ds-text-muted)]">
                  数据经 Zod Schema 与构建门禁校验，非虚构市价或占位数值。
                </p>
              </div>
            </OrnatePanel>
          </div>
        </div>
      </section>

      {/* Compact Semantic Icon Legend Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] px-3.5 py-2.5 text-xs text-[var(--ds-text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 text-[var(--ds-gold-primary)]" />
          全部入口均直连真实 Next.js App Router 路由与 Zod 验证数据集，手机与桌面浏览器零功能删减。
        </span>
        <Link
          href="/passive-tree/benchmark"
          className="text-[var(--ds-gold-primary)] hover:underline"
        >
          Canvas 2D 性能基准
        </Link>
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
        <pre className="ds-scrollbar max-h-72 overflow-auto rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-input)] p-3 font-mono text-xs text-[var(--ds-text-secondary)]">
          {exportJsonText}
        </pre>
      </Dialog>
    </div>
  );

  if (embedded) {
    return <div data-testid="home-010">{content}</div>;
  }

  return (
    <div data-testid="home-010">
      <DesktopAppShell
        activeHref="/"
        headerProps={{
          title: `流放之路 2 Wiki · PoE2 ${gameVersion}`,
          subtitle: "中文机制百科 · 双语全局检索 · 4,481 节点天赋树规划工作台（Web 版）",
          eyebrow: previewMode
            ? "SPRINT 04 · WEB PC HOMEPAGE PREVIEW"
            : "PATH OF EXILE 2 · WEB EDITION",
          badgeText: `${stats.articleCount} 篇已核实机制词条`,
          searchProps: {
            placeholder: "检索机制、技能、装备、职业或基石（如 ES / 狂热誓言）...",
            actionLabel: "搜索",
          },
          actions: (
            <Link href="/passive-tree">
              <OrnateButton
                variant="secondary"
                size="sm"
                leftIcon={<GitFork className="h-3.5 w-3.5" />}
              >
                天赋规划器
              </OrnateButton>
            </Link>
          ),
        }}
        footerProps={{
          versionLabel: `PoE2 Wiki · Web PC V1.0 · PoE2 ${gameVersion}`,
        }}
      >
        {content}
      </DesktopAppShell>
    </div>
  );
}
