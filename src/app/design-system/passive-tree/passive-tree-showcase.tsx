"use client";

import * as React from "react";
import Link from "next/link";
import { GitBranch, Home, Sparkles } from "lucide-react";
import {
  CanvasToolbar,
  DesktopAppShell,
  GameBadge,
  MiniMap,
  OrnateButton,
  OrnatePanel,
  SectionHeader,
  TreeCanvasStage,
  type TreeRouteOverlay,
  type TreeViewTransform,
} from "@/design-system";
import {
  buildGraphIndex,
  findShortestPathAStar,
  planPassiveRoute,
  validatePassiveTreeGraph,
  type PassiveTreeGraph,
} from "@/domain/passive-tree";

const SHOWCASE_NAV_LINKS = [
  { label: "总览", href: "/design-system" },
  { label: "UI Kit", href: "/design-system/ui-kit" },
  { label: "首页组件", href: "/design-system/home" },
  { label: "天赋树", href: "/design-system/passive-tree", active: true },
  { label: "工作台", href: "/design-system/workspace" },
  { label: "收藏夹", href: "/design-system/favorites" },
] as const;

function canonicalEdgeKey(a: string, b: string): string {
  return a < b ? `${a}<->${b}` : `${b}<->${a}`;
}

export interface PassiveTreeShowcaseProps {
  initialSampleGraph: PassiveTreeGraph;
}

export function PassiveTreeShowcase({ initialSampleGraph }: PassiveTreeShowcaseProps) {
  const [graph, setGraph] = React.useState<PassiveTreeGraph>(initialSampleGraph);
  const [datasetSource, setDatasetSource] = React.useState<"sample" | "official">("sample");
  const [loadingOfficial, setLoadingOfficial] = React.useState(false);
  const [officialError, setOfficialError] = React.useState<string | null>(null);
  const [inspectedNodeId, setInspectedNodeId] = React.useState<string | null>(null);
  const [standaloneZoom, setStandaloneZoom] = React.useState(1);
  const [standaloneLabels, setStandaloneLabels] = React.useState(false);
  const [standaloneTransform, setStandaloneTransform] = React.useState<TreeViewTransform>({
    x: 0,
    y: 0,
    zoom: 1,
  });

  const graphIndex = React.useMemo(() => buildGraphIndex(graph), [graph]);

  const startNodeId = React.useMemo(() => {
    if (datasetSource === "official" && graphIndex.nodesById.has("47175")) {
      return "47175";
    }
    return (
      graph.classStarts[0]?.startNodeId ??
      graph.nodes.find((n) => n.kind === "class_start")?.id ??
      graph.nodes[0]?.id ??
      ""
    );
  }, [datasetSource, graph, graphIndex]);

  const defaultTargetsA = React.useMemo(() => {
    const candidates =
      datasetSource === "official"
        ? ["5710", "45363", "48006"]
        : ["n_notable_1", "n_keystone_center"];
    return candidates.filter((id) => graphIndex.nodesById.has(id));
  }, [datasetSource, graphIndex]);

  const defaultTargetsB = React.useMemo(() => {
    const candidates =
      datasetSource === "official" ? ["7721", "32416", "64327"] : ["n_notable_2", "n_notable_3"];
    return candidates.filter((id) => graphIndex.nodesById.has(id));
  }, [datasetSource, graphIndex]);

  const routeOverlays = React.useMemo<TreeRouteOverlay[]>(() => {
    if (!startNodeId || !graphIndex.nodesById.has(startNodeId)) return [];
    const resA = planPassiveRoute(graphIndex, {
      startNodeId,
      targetNodeIds: defaultTargetsA,
      pointBudget: datasetSource === "official" ? 24 : 12,
    });
    const resB = planPassiveRoute(graphIndex, {
      startNodeId,
      targetNodeIds: defaultTargetsB,
      pointBudget: datasetSource === "official" ? 24 : 12,
    });

    return [
      {
        id: "showcase-route-a",
        label: datasetSource === "official" ? "狂战物理主线 A" : "示例进攻主线 A",
        slot: "a",
        visible: true,
        nodeIds: resA.selectedNodeIds,
        edgeKeys: resA.selectedEdges.map((edge) => canonicalEdgeKey(edge.from, edge.to)),
      },
      {
        id: "showcase-route-b",
        label: datasetSource === "official" ? "护甲格挡稳健 B" : "示例稳健防线 B",
        slot: "b",
        visible: true,
        nodeIds: resB.selectedNodeIds,
        edgeKeys: resB.selectedEdges.map((edge) => canonicalEdgeKey(edge.from, edge.to)),
      },
    ];
  }, [datasetSource, defaultTargetsA, defaultTargetsB, graphIndex, startNodeId]);

  const astarGoalId = React.useMemo(() => {
    if (inspectedNodeId && graphIndex.nodesById.has(inspectedNodeId)) {
      return inspectedNodeId;
    }
    return defaultTargetsA[defaultTargetsA.length - 1] ?? defaultTargetsA[0] ?? null;
  }, [defaultTargetsA, graphIndex, inspectedNodeId]);

  const astarResult = React.useMemo(() => {
    if (!startNodeId || !astarGoalId) return null;
    if (!graphIndex.nodesById.has(startNodeId) || !graphIndex.nodesById.has(astarGoalId)) {
      return null;
    }
    return {
      startName: graphIndex.nodesById.get(startNodeId)?.name ?? startNodeId,
      goalName: graphIndex.nodesById.get(astarGoalId)?.name ?? astarGoalId,
      result: findShortestPathAStar(graphIndex, startNodeId, astarGoalId),
    };
  }, [astarGoalId, graphIndex, startNodeId]);

  async function handleLoadOfficialTree() {
    setLoadingOfficial(true);
    setOfficialError(null);
    try {
      const res = await fetch("/api/passive-tree/official");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw: unknown = await res.json();
      const validated = validatePassiveTreeGraph(raw);
      if (!validated.ok) throw new Error("官方天赋树数据 Schema 校验失败");
      setGraph(validated.data);
      setDatasetSource("official");
      setInspectedNodeId(null);
    } catch (err) {
      setOfficialError(err instanceof Error ? err.message : "加载官方天赋树失败");
    } finally {
      setLoadingOfficial(false);
    }
  }

  function handleUseSampleGraph() {
    setGraph(initialSampleGraph);
    setDatasetSource("sample");
    setInspectedNodeId(null);
    setOfficialError(null);
  }

  return (
    <DesktopAppShell
      activeHref="/passive-tree"
      maxWidth="2560"
      headerProps={{
        eyebrow: "DESIGN SYSTEM SHOWCASE · SHOW-009",
        title: "天赋树画布组件规范（Passive Tree Canvas）",
        subtitle:
          "HTML5 Canvas 2D 渲染 · --ds-route-a..d 多路线叠加 · CanvasToolbar · MiniMap · A* 诊断",
        badgeText: `${graph.nodes.length.toLocaleString("en-US")} 节点`,
      }}
      footerProps={{
        versionLabel: `Design System Showcase · SHOW-009 · ${graph.nodes.length.toLocaleString("en-US")} 节点`,
      }}
    >
      <div data-testid="show-009" className="min-w-0 space-y-6">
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
            <span className="font-medium text-[var(--ds-gold-bright)]">SHOW-009 天赋树组件</span>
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

        {/* Dataset switcher + A* live readout */}
        <section aria-label="交互画布与数据集切换" className="space-y-4">
          <SectionHeader
            title="1. TreeCanvasStage 完整画布舞台（TREE-003 ~ TREE-012）"
            subtitle="滚轮定点缩放（0.25x–4x）、拖拽平移、点击节点触发 A* 最短路径诊断，左下角图例与右下角 MiniMap 保持清晰间距"
            badgeText={datasetSource === "official" ? "官方 4,481 节点" : "sample-graph.json"}
            icon={<GitBranch className="h-4 w-4" />}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <OrnateButton
                variant={datasetSource === "sample" ? "primary" : "secondary"}
                size="xs"
                onClick={handleUseSampleGraph}
              >
                示例图（{initialSampleGraph.nodes.length} 节点）
              </OrnateButton>
              <OrnateButton
                variant={datasetSource === "official" ? "primary" : "secondary"}
                size="xs"
                disabled={loadingOfficial}
                onClick={() => void handleLoadOfficialTree()}
              >
                {loadingOfficial ? "加载官方树中..." : "加载官方 4,481 节点主树"}
              </OrnateButton>
              {officialError ? (
                <span className="ds-type-caption text-[var(--ds-danger)]">{officialError}</span>
              ) : null}
            </div>

            {astarResult ? (
              <div className="flex flex-wrap items-center gap-2 ds-type-caption">
                <span className="inline-flex items-center gap-1 text-[var(--ds-cyan-glow)]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  A*（ALG-004）
                </span>
                <span className="text-[var(--ds-text-secondary)]">
                  {astarResult.startName} → {astarResult.goalName}
                </span>
                <GameBadge tone="cyan" size="sm">
                  步数 {Math.max(0, astarResult.result.selectedNodeIds.length - 1)} · 扩展{" "}
                  {astarResult.result.expandedCount} · 权重{" "}
                  {astarResult.result.totalEdgeWeight.toFixed(1)}
                </GameBadge>
              </div>
            ) : null}
          </div>

          <TreeCanvasStage
            graph={graph}
            startNodeId={startNodeId}
            targetNodeIds={defaultTargetsA}
            routes={routeOverlays}
            inspectedNodeId={inspectedNodeId}
            showToolbar
            showMiniMap
            onSelectNode={(nodeId) => setInspectedNodeId(nodeId)}
            canvasHeightClassName="h-[440px] sm:h-[500px] lg:h-[560px]"
          />
        </section>

        {/* Standalone CanvasToolbar & MiniMap */}
        <section aria-label="画布子组件独立展示" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <OrnatePanel
            title="2. CanvasToolbar 独立控件（TREE-010）"
            subtitle="放大/缩小（0.25x–4x）、重置视角、适配路线、切换标签、全屏按钮"
            padding="md"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <CanvasToolbar
                zoom={standaloneZoom}
                showLabels={standaloneLabels}
                hasRoutes
                onZoomIn={() =>
                  setStandaloneZoom((z) => Math.min(4, Number((z * 1.25).toFixed(2))))
                }
                onZoomOut={() =>
                  setStandaloneZoom((z) => Math.max(0.25, Number((z * 0.8).toFixed(2))))
                }
                onResetView={() => setStandaloneZoom(1)}
                onFitRoutes={() => setStandaloneZoom(1.5)}
                onToggleLabels={() => setStandaloneLabels((prev) => !prev)}
                onToggleFullscreen={() => {}}
              />
              <div className="space-y-1 ds-type-caption text-[var(--ds-text-secondary)]">
                <div>
                  当前缩放：
                  <span className="ds-type-numeric text-[var(--ds-gold-bright)]">
                    {standaloneZoom.toFixed(2)}x
                  </span>
                </div>
                <div>节点标签：{standaloneLabels ? "已开启" : "已隐藏"}</div>
              </div>
            </div>
          </OrnatePanel>

          <OrnatePanel
            title="3. MiniMap 实时缩略图（TREE-011）"
            subtitle="132×96px Canvas 2D 缩略图 · 支持多路线叠加与点击居中"
            padding="md"
          >
            <div className="flex flex-wrap items-center gap-4">
              <MiniMap
                graph={graph}
                transform={standaloneTransform}
                viewportWidth={720}
                viewportHeight={520}
                routes={routeOverlays}
                startNodeId={startNodeId}
                inspectedNodeId={inspectedNodeId}
                onRecenter={(worldX, worldY) =>
                  setStandaloneTransform((prev) => ({
                    ...prev,
                    x: -worldX * prev.zoom,
                    y: -worldY * prev.zoom,
                  }))
                }
              />
              <div className="min-w-0 flex-1 space-y-1 ds-type-caption text-[var(--ds-text-secondary)]">
                <div>点击缩略图任意位置可实时重定位视口中心：</div>
                <div className="ds-type-numeric text-[var(--ds-gold-bright)]">
                  x={standaloneTransform.x.toFixed(0)}, y={standaloneTransform.y.toFixed(0)}, zoom=
                  {standaloneTransform.zoom.toFixed(2)}x
                </div>
              </div>
            </div>
          </OrnatePanel>
        </section>
      </div>
    </DesktopAppShell>
  );
}
