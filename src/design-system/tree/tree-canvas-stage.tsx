"use client";

import * as React from "react";
import { Tag } from "@/design-system/components";
import { CornerOrnament } from "@/design-system/decorative";
import type {
  PassiveEdgeArc,
  PassiveNode,
  PassiveNodeKind,
  PassiveTreeGraph,
} from "@/domain/passive-tree";
import { drawPassiveEdgePath } from "@/features/passive-tree/canvas-edge-draw";
import { computeCanvasLabelPlacements } from "@/features/passive-tree/canvas-label-layout";
import { computeCursorAnchoredWheelTransform } from "@/features/passive-tree/canvas-wheel-zoom";
import { cn } from "@/lib/utils";
import { CanvasToolbar } from "./canvas-toolbar";
import {
  MiniMap,
  ROUTE_SLOT_TOKEN_VAR,
  resolveDsCanvasColor,
  type RouteSlot,
  type TreeRouteOverlay,
  type TreeViewTransform,
} from "./mini-map";

export interface TreeFocusRequest {
  nodeId: string;
  seq: number;
}

export interface TreeCanvasStageProps {
  graph: PassiveTreeGraph;
  startNodeId?: string;
  targetNodeIds?: readonly string[];
  /** Multi-route overlays rendered using `--ds-route-a..d`. */
  routes?: readonly TreeRouteOverlay[];
  /** Optional single-route fallback mapped to `--ds-route-a` when `routes` is omitted. */
  routeNodeIds?: ReadonlySet<string>;
  routeEdgeKeys?: ReadonlySet<string>;
  highlightedNodeIds?: ReadonlySet<string>;
  inspectedNodeId?: string | null;
  focusRequest?: TreeFocusRequest | null;
  minZoom?: number;
  maxZoom?: number;
  initialShowLabels?: boolean;
  showToolbar?: boolean;
  showMiniMap?: boolean;
  onSelectNode?: (nodeId: string) => void;
  onToggleTarget?: (nodeId: string) => void;
  className?: string;
  canvasHeightClassName?: string;
}

/**
 * TREE-004: Hierarchical node radii in world units so small/notable/keystone/class_start
 * scale cleanly without colliding on the 4,481-node PoE2 official passive tree.
 */
const NODE_RADII: Record<PassiveNodeKind, number> = {
  class_start: 18,
  keystone: 14.5,
  notable: 10.5,
  mastery: 8.5,
  jewel_socket: 7.5,
  small: 4.5,
};

const NODE_KIND_LABEL: Record<PassiveNodeKind, string> = {
  class_start: "职业起点",
  keystone: "基石天赋",
  notable: "核心天赋",
  mastery: "专精节点",
  jewel_socket: "珠宝插槽",
  small: "小型天赋",
};

const ROUTE_SLOT_LABEL: Record<RouteSlot, string> = {
  a: "方案 A",
  b: "方案 B",
  c: "方案 C",
  d: "方案 D",
};

function canonicalEdgeKey(a: string, b: string): string {
  return a < b ? `${a}<->${b}` : `${b}<->${a}`;
}

function clampZoom(zoom: number, minZoom: number, maxZoom: number): number {
  return Math.min(maxZoom, Math.max(minZoom, zoom));
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function computeNodesFitTransform(
  nodes: readonly PassiveNode[],
  width: number,
  height: number,
  minZoom: number,
  maxZoom: number
): TreeViewTransform {
  if (nodes.length === 0 || width <= 0 || height <= 0) {
    return { x: 0, y: 0, zoom: clampZoom(1, minZoom, maxZoom) };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const node of nodes) {
    if (node.position.x < minX) minX = node.position.x;
    if (node.position.x > maxX) maxX = node.position.x;
    if (node.position.y < minY) minY = node.position.y;
    if (node.position.y > maxY) maxY = node.position.y;
  }

  const spanX = Math.max(80, maxX - minX);
  const spanY = Math.max(80, maxY - minY);
  const padding = 56;
  const availW = Math.max(80, width - padding * 2);
  const availH = Math.max(80, height - padding * 2);
  const zoom = clampZoom(Math.min(availW / spanX, availH / spanY), minZoom, maxZoom);

  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;

  return {
    x: -midX * zoom,
    y: -midY * zoom,
    zoom,
  };
}

interface NormalizedRoute {
  id: string;
  label: string;
  slot: RouteSlot;
  nodeSet: ReadonlySet<string>;
  edgeSet: ReadonlySet<string> | null;
}

/**
 * TREE-003..009, TREE-012: Desktop V1.0 HTML5 Canvas 2D passive tree stage.
 * Reuses `drawPassiveEdgePath`, `computeCursorAnchoredWheelTransform`, and
 * `computeCanvasLabelPlacements`, with `--ds-route-a..d` multi-route overlays,
 * floating `CanvasToolbar`, live `MiniMap`, and accessible hover tooltip.
 */
export function TreeCanvasStage({
  graph,
  startNodeId = "",
  targetNodeIds = [],
  routes,
  routeNodeIds,
  routeEdgeKeys,
  highlightedNodeIds,
  inspectedNodeId = null,
  focusRequest = null,
  minZoom = 0.25,
  maxZoom = 4,
  initialShowLabels = false,
  showToolbar = true,
  showMiniMap = true,
  onSelectNode,
  onToggleTarget,
  className,
  canvasHeightClassName,
}: TreeCanvasStageProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const activePointersRef = React.useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchDistRef = React.useRef<number | null>(null);
  const dragStartRef = React.useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const gestureModeRef = React.useRef<"idle" | "tap-candidate" | "panning" | "pinching">("idle");
  const hasUserInteractedRef = React.useRef(false);

  const [viewportSize, setViewportSize] = React.useState<{ width: number; height: number }>({
    width: 720,
    height: 520,
  });
  const [transform, setTransform] = React.useState<TreeViewTransform>(() =>
    computeNodesFitTransform(graph.nodes, 720, 520, minZoom, maxZoom)
  );
  const [prevGraph, setPrevGraph] = React.useState(graph);
  const [prevFocusSeq, setPrevFocusSeq] = React.useState<number | null>(null);
  const [hovered, setHovered] = React.useState<{
    node: PassiveNode;
    left: number;
    top: number;
  } | null>(null);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [showAllLabels, setShowAllLabels] = React.useState(initialShowLabels);

  const nodesById = React.useMemo(() => {
    const map = new Map<string, PassiveNode>();
    for (const node of graph.nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [graph.nodes]);

  const targetSet = React.useMemo(() => new Set(targetNodeIds), [targetNodeIds]);

  const normalizedRoutes = React.useMemo<NormalizedRoute[]>(() => {
    if (routes && routes.length > 0) {
      return routes
        .filter((route) => route.visible !== false)
        .map((route) => ({
          id: route.id,
          label: route.label ?? ROUTE_SLOT_LABEL[route.slot],
          slot: route.slot,
          nodeSet: route.nodeIds instanceof Set ? route.nodeIds : new Set(route.nodeIds),
          edgeSet: route.edgeKeys
            ? route.edgeKeys instanceof Set
              ? route.edgeKeys
              : new Set(route.edgeKeys)
            : null,
        }));
    }

    if ((routeNodeIds && routeNodeIds.size > 0) || (routeEdgeKeys && routeEdgeKeys.size > 0)) {
      return [
        {
          id: "route-a",
          label: ROUTE_SLOT_LABEL.a,
          slot: "a",
          nodeSet: routeNodeIds ?? new Set<string>(),
          edgeSet: routeEdgeKeys ?? null,
        },
      ];
    }

    return [];
  }, [routes, routeNodeIds, routeEdgeKeys]);

  const miniMapRoutes = React.useMemo<TreeRouteOverlay[]>(
    () =>
      normalizedRoutes.map((route) => ({
        id: route.id,
        label: route.label,
        slot: route.slot,
        visible: true,
        nodeIds: route.nodeSet,
        edgeKeys: route.edgeSet ?? undefined,
      })),
    [normalizedRoutes]
  );

  const primaryRouteNodeSet = React.useMemo(() => {
    const merged = new Set<string>();
    for (const route of normalizedRoutes) {
      for (const id of route.nodeSet) {
        merged.add(id);
      }
    }
    return merged;
  }, [normalizedRoutes]);

  if (graph !== prevGraph) {
    setPrevGraph(graph);
    setHovered(null);
    setTransform(
      computeNodesFitTransform(
        graph.nodes,
        viewportSize.width,
        viewportSize.height,
        minZoom,
        maxZoom
      )
    );
  }

  React.useEffect(() => {
    hasUserInteractedRef.current = false;
  }, [graph]);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      setViewportSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height }
      );
      if (!hasUserInteractedRef.current && prevFocusSeq === null) {
        setTransform(computeNodesFitTransform(graph.nodes, width, height, minZoom, maxZoom));
      }
    };

    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [graph.nodes, maxZoom, minZoom, prevFocusSeq]);

  if (focusRequest && focusRequest.seq !== prevFocusSeq) {
    setPrevFocusSeq(focusRequest.seq);
    const targetNode = nodesById.get(focusRequest.nodeId);
    if (targetNode) {
      const nextZoom = clampZoom(Math.max(transform.zoom, 1), minZoom, maxZoom);
      setTransform({
        x: -targetNode.position.x * nextZoom,
        y: -targetNode.position.y * nextZoom,
        zoom: nextZoom,
      });
    }
  }

  const drawCanvas = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const { width, height } = viewportSize;
    const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const targetW = Math.floor(width * dpr);
    const targetH = Math.floor(height * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const host = containerRef.current;
    const bgBase = resolveDsCanvasColor(host, "--ds-bg-base");
    const bgPanel = resolveDsCanvasColor(host, "--ds-bg-panel");
    const bgElevated = resolveDsCanvasColor(host, "--ds-bg-elevated");
    const borderDefault = resolveDsCanvasColor(host, "--ds-border-default");
    const goldPrimary = resolveDsCanvasColor(host, "--ds-gold-primary");
    const goldBright = resolveDsCanvasColor(host, "--ds-gold-bright");
    const goldBorder = resolveDsCanvasColor(host, "--ds-gold-border");
    const textPrimary = resolveDsCanvasColor(host, "--ds-text-primary");
    const textMuted = resolveDsCanvasColor(host, "--ds-text-muted");
    const arcanePurple = resolveDsCanvasColor(host, "--ds-arcane-purple");
    const arcaneBlue = resolveDsCanvasColor(host, "--ds-arcane-blue");
    const successColor = resolveDsCanvasColor(host, "--ds-success");
    const routeColors: Record<RouteSlot, string> = {
      a: resolveDsCanvasColor(host, ROUTE_SLOT_TOKEN_VAR.a),
      b: resolveDsCanvasColor(host, ROUTE_SLOT_TOKEN_VAR.b),
      c: resolveDsCanvasColor(host, ROUTE_SLOT_TOKEN_VAR.c),
      d: resolveDsCanvasColor(host, ROUTE_SLOT_TOKEN_VAR.d),
    };

    const nodeFillByKind: Record<PassiveNodeKind, string> = {
      class_start: successColor,
      keystone: routeColors.c,
      notable: arcaneBlue,
      mastery: arcanePurple,
      jewel_socket: routeColors.a,
      small: textMuted,
    };

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = bgBase;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    const centerX = width / 2 + transform.x;
    const centerY = height / 2 + transform.y;
    ctx.translate(centerX, centerY);
    ctx.scale(transform.zoom, transform.zoom);

    const pad = 64 / Math.max(transform.zoom, 0.1);
    const minWorldX = -centerX / transform.zoom - pad;
    const maxWorldX = (width - centerX) / transform.zoom + pad;
    const minWorldY = -centerY / transform.zoom - pad;
    const maxWorldY = (height - centerY) / transform.zoom + pad;

    type DrawableEdge = {
      ax: number;
      ay: number;
      bx: number;
      by: number;
      arc?: PassiveEdgeArc;
    };

    const routeBuckets = new Map<string, DrawableEdge[]>();
    for (const route of normalizedRoutes) {
      routeBuckets.set(route.id, []);
    }

    // 1. Batched base edges (frustum-culled)
    ctx.strokeStyle = borderDefault;
    ctx.lineWidth = Math.max(1, 1.35 / transform.zoom);
    ctx.beginPath();

    for (const edge of graph.edges) {
      const a = nodesById.get(edge.from);
      const b = nodesById.get(edge.to);
      if (!a || !b) continue;

      const eMinX = Math.min(a.position.x, b.position.x);
      const eMaxX = Math.max(a.position.x, b.position.x);
      const eMinY = Math.min(a.position.y, b.position.y);
      const eMaxY = Math.max(a.position.y, b.position.y);
      if (eMaxX < minWorldX || eMinX > maxWorldX || eMaxY < minWorldY || eMinY > maxWorldY) {
        continue;
      }

      const key = canonicalEdgeKey(edge.from, edge.to);
      let inAnyRoute = false;

      for (const route of normalizedRoutes) {
        const matches = route.edgeSet
          ? route.edgeSet.has(key)
          : route.nodeSet.has(edge.from) && route.nodeSet.has(edge.to);
        if (matches) {
          inAnyRoute = true;
          routeBuckets.get(route.id)?.push({
            ax: a.position.x,
            ay: a.position.y,
            bx: b.position.x,
            by: b.position.y,
            arc: edge.arc,
          });
        }
      }

      if (!inAnyRoute) {
        drawPassiveEdgePath(ctx, a.position.x, a.position.y, b.position.x, b.position.y, edge.arc);
      }
    }
    ctx.stroke();

    // 2. Multi-route overlays (--ds-route-a..d), drawn back-to-front so primary route-a sits on top
    for (let i = normalizedRoutes.length - 1; i >= 0; i--) {
      const route = normalizedRoutes[i];
      const edges = routeBuckets.get(route.id);
      if (!edges || edges.length === 0) continue;

      const routeColor = routeColors[route.slot];
      const widthStep = 1 + i * 0.55;

      ctx.save();
      ctx.strokeStyle = routeColor;
      ctx.lineWidth = Math.max(2.2, (2.6 * widthStep) / transform.zoom);
      ctx.shadowColor = routeColor;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (const edge of edges) {
        drawPassiveEdgePath(ctx, edge.ax, edge.ay, edge.bx, edge.by, edge.arc);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 3. Nodes with hierarchical sizes, ornate rings & route glows
    const hoveredId = hovered?.node.id ?? null;
    const hasClusterFilter = Boolean(highlightedNodeIds && highlightedNodeIds.size > 0);

    for (const node of graph.nodes) {
      const { x, y } = node.position;
      if (x < minWorldX || x > maxWorldX || y < minWorldY || y > maxWorldY) {
        continue;
      }

      const radius = NODE_RADII[node.kind];
      const isStart = node.id === startNodeId;
      const isTarget = targetSet.has(node.id);
      const isInspected = node.id === inspectedNodeId;
      const isHovered = node.id === hoveredId;
      const isHighlighted = hasClusterFilter ? highlightedNodeIds!.has(node.id) : false;

      const memberRoutes = normalizedRoutes.filter((r) => r.nodeSet.has(node.id));
      const inRoute = memberRoutes.length > 0;

      ctx.globalAlpha =
        hasClusterFilter && !isHighlighted && !inRoute && !isStart && !isTarget && !isInspected
          ? 0.25
          : 1;

      if (isHighlighted && !inRoute && !isStart && !isTarget) {
        ctx.beginPath();
        ctx.arc(x, y, radius + 4.5, 0, Math.PI * 2);
        ctx.strokeStyle = arcanePurple;
        ctx.lineWidth = Math.max(1.6, 2 / transform.zoom);
        ctx.stroke();
      }

      // Multi-route rings (--ds-route-a..d)
      if (inRoute) {
        for (let i = 0; i < memberRoutes.length; i++) {
          const rColor = routeColors[memberRoutes[i].slot];
          ctx.beginPath();
          ctx.arc(x, y, radius + 3 + i * 2.5, 0, Math.PI * 2);
          ctx.strokeStyle = rColor;
          ctx.lineWidth = Math.max(1.5, 2 / transform.zoom);
          ctx.stroke();
        }
      }

      if (isStart || isTarget) {
        ctx.beginPath();
        ctx.arc(x, y, radius + 4, 0, Math.PI * 2);
        ctx.strokeStyle = isStart ? successColor : routeColors.a;
        ctx.lineWidth = Math.max(1.6, 2.2 / transform.zoom);
        ctx.stroke();
      }

      // Node core shape
      ctx.beginPath();
      if (node.kind === "jewel_socket") {
        ctx.moveTo(x, y - radius);
        ctx.lineTo(x + radius, y);
        ctx.lineTo(x, y + radius);
        ctx.lineTo(x - radius, y);
        ctx.closePath();
      } else {
        ctx.arc(x, y, radius, 0, Math.PI * 2);
      }
      ctx.fillStyle = inRoute ? goldPrimary : nodeFillByKind[node.kind];
      ctx.fill();

      // Ornate border for keystones, notables, and class starts
      if (node.kind === "keystone" || node.kind === "notable" || node.kind === "class_start") {
        ctx.strokeStyle = inRoute ? goldBright : goldBorder;
        ctx.lineWidth = Math.max(1.1, 1.5 / transform.zoom);
        ctx.stroke();
      }

      if (isInspected || isHovered) {
        ctx.beginPath();
        ctx.arc(x, y, radius + 6.5, 0, Math.PI * 2);
        ctx.strokeStyle = isInspected ? goldBright : textPrimary;
        ctx.lineWidth = Math.max(1.8, (isInspected ? 2.4 : 1.7) / transform.zoom);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    }

    ctx.restore();

    // 4. Screen-space collision-free labels
    const placements = computeCanvasLabelPlacements({
      nodes: graph.nodes,
      viewportWidth: width,
      viewportHeight: height,
      centerX,
      centerY,
      zoom: transform.zoom,
      nodeRadii: NODE_RADII,
      startNodeId,
      targetNodeIds: targetSet,
      routeNodeIds: primaryRouteNodeSet,
      inspectedNodeId,
      hoveredNodeId: hoveredId,
      showAllLabels,
      measureTextWidth: (text, fontSize) => {
        ctx.font = `500 ${fontSize}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
        return ctx.measureText(text).width;
      },
    });

    if (placements.length > 0) {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const label of placements) {
        const isFocus = label.isInspected || label.isHovered;
        traceRoundedRect(ctx, label.rect.x, label.rect.y, label.rect.width, label.rect.height, 4);
        ctx.fillStyle = isFocus ? bgElevated : bgPanel;
        ctx.globalAlpha = isFocus ? 0.96 : 0.88;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = label.isInspected
          ? goldBright
          : label.isHovered
            ? goldPrimary
            : label.isTarget
              ? routeColors.a
              : label.isStart
                ? successColor
                : borderDefault;
        ctx.lineWidth = isFocus ? 1.25 : 1;
        ctx.stroke();

        ctx.font = `${isFocus ? 600 : 500} ${label.fontSize}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
        ctx.fillStyle = label.isInspected
          ? goldBright
          : label.isHovered
            ? textPrimary
            : goldPrimary;
        ctx.fillText(label.text, label.textX, label.textY);
      }
    }
  }, [
    graph.edges,
    graph.nodes,
    highlightedNodeIds,
    hovered?.node.id,
    inspectedNodeId,
    nodesById,
    normalizedRoutes,
    primaryRouteNodeSet,
    showAllLabels,
    startNodeId,
    targetSet,
    transform,
    viewportSize,
  ]);

  React.useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const hitTestNodeAtClient = React.useCallback(
    (
      clientX: number,
      clientY: number
    ): { node: PassiveNode; localX: number; localY: number } | null => {
      const container = containerRef.current;
      if (!container) return null;
      const rect = container.getBoundingClientRect();
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      const worldX = (localX - (rect.width / 2 + transform.x)) / transform.zoom;
      const worldY = (localY - (rect.height / 2 + transform.y)) / transform.zoom;

      let closest: PassiveNode | null = null;
      let bestDistSq = Infinity;
      const hitRadius = 18 / Math.max(transform.zoom, minZoom);
      const hitRadiusSq = hitRadius * hitRadius;

      for (const node of graph.nodes) {
        const dx = node.position.x - worldX;
        const dy = node.position.y - worldY;
        const dSq = dx * dx + dy * dy;
        if (dSq <= hitRadiusSq && dSq < bestDistSq) {
          bestDistSq = dSq;
          closest = node;
        }
      }

      return closest ? { node: closest, localX, localY } : null;
    },
    [graph.nodes, minZoom, transform]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    hasUserInteractedRef.current = true;
    setHovered(null);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic PointerEvents may not implement setPointerCapture
    }
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 1) {
      gestureModeRef.current = "tap-candidate";
      dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
      pinchDistRef.current = null;
    } else if (activePointersRef.current.size >= 2) {
      gestureModeRef.current = "pinching";
      const pts = Array.from(activePointersRef.current.values());
      pinchDistRef.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prev = activePointersRef.current.get(e.pointerId);
    if (!prev) {
      if (e.pointerType === "mouse" && gestureModeRef.current === "idle") {
        const hit = hitTestNodeAtClient(e.clientX, e.clientY);
        if (hit) {
          setHovered({
            node: hit.node,
            left: Math.min(Math.max(12, hit.localX + 16), Math.max(12, viewportSize.width - 252)),
            top: Math.min(Math.max(12, hit.localY + 16), Math.max(12, viewportSize.height - 132)),
          });
        } else if (hovered !== null) {
          setHovered(null);
        }
      }
      return;
    }

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (gestureModeRef.current === "pinching" && activePointersRef.current.size >= 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const prevDist = pinchDistRef.current;
      if (prevDist && prevDist > 0 && containerRef.current) {
        const ratio = dist / prevDist;
        const rect = containerRef.current.getBoundingClientRect();
        const midX = (pts[0].x + pts[1].x) / 2 - (rect.left + rect.width / 2);
        const midY = (pts[0].y + pts[1].y) / 2 - (rect.top + rect.height / 2);
        setTransform((t) => {
          const nextZoom = clampZoom(t.zoom * ratio, minZoom, maxZoom);
          const scaleFactor = nextZoom / t.zoom;
          return {
            x: midX - (midX - t.x) * scaleFactor,
            y: midY - (midY - t.y) * scaleFactor,
            zoom: nextZoom,
          };
        });
      }
      pinchDistRef.current = dist;
      return;
    }

    if (gestureModeRef.current !== "tap-candidate" && gestureModeRef.current !== "panning") {
      return;
    }

    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    if (dragStartRef.current) {
      const distMoved = Math.hypot(
        e.clientX - dragStartRef.current.x,
        e.clientY - dragStartRef.current.y
      );
      if (distMoved > 6) {
        gestureModeRef.current = "panning";
        dragStartRef.current.moved = true;
      }
    }
    setTransform((t) => ({ ...t, x: t.x + dx, y: t.y + dy }));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchDistRef.current = null;
    }

    if (
      gestureModeRef.current === "tap-candidate" &&
      activePointersRef.current.size === 0 &&
      dragStartRef.current &&
      !dragStartRef.current.moved
    ) {
      const hit = hitTestNodeAtClient(e.clientX, e.clientY);
      if (hit) {
        onSelectNode?.(hit.node.id);
      }
    }

    if (activePointersRef.current.size === 0) {
      gestureModeRef.current = "idle";
      dragStartRef.current = null;
    }
  };

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      hasUserInteractedRef.current = true;
      setHovered(null);
      const rect = el.getBoundingClientRect();
      setTransform((t) => computeCursorAnchoredWheelTransform(t, e, rect, { minZoom, maxZoom }));
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [maxZoom, minZoom]);

  React.useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isFullscreen]);

  const handleZoomBy = (factor: number) => {
    hasUserInteractedRef.current = true;
    setTransform((t) => {
      const nextZoom = clampZoom(Number((t.zoom * factor).toFixed(3)), minZoom, maxZoom);
      const scaleFactor = nextZoom / t.zoom;
      return {
        x: t.x * scaleFactor,
        y: t.y * scaleFactor,
        zoom: nextZoom,
      };
    });
  };

  const handleResetView = () => {
    hasUserInteractedRef.current = true;
    setTransform(
      computeNodesFitTransform(
        graph.nodes,
        viewportSize.width,
        viewportSize.height,
        minZoom,
        maxZoom
      )
    );
  };

  const handleFitRoutes = () => {
    hasUserInteractedRef.current = true;
    const focusNodes: PassiveNode[] = [];
    for (const id of primaryRouteNodeSet) {
      const node = nodesById.get(id);
      if (node) focusNodes.push(node);
    }
    if (focusNodes.length === 0) {
      handleResetView();
      return;
    }
    setTransform(
      computeNodesFitTransform(
        focusNodes,
        viewportSize.width,
        viewportSize.height,
        minZoom,
        maxZoom
      )
    );
  };

  const handleMiniMapRecenter = (worldX: number, worldY: number) => {
    hasUserInteractedRef.current = true;
    setTransform((t) => ({
      ...t,
      x: -worldX * t.zoom,
      y: -worldY * t.zoom,
    }));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const panStep = 48;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      hasUserInteractedRef.current = true;
      setTransform((t) => ({ ...t, x: t.x + panStep }));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      hasUserInteractedRef.current = true;
      setTransform((t) => ({ ...t, x: t.x - panStep }));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      hasUserInteractedRef.current = true;
      setTransform((t) => ({ ...t, y: t.y + panStep }));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      hasUserInteractedRef.current = true;
      setTransform((t) => ({ ...t, y: t.y - panStep }));
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      handleZoomBy(1.2);
    } else if (e.key === "-") {
      e.preventDefault();
      handleZoomBy(0.85);
    } else if (e.key === "0") {
      e.preventDefault();
      handleResetView();
    } else if (e.key === "Escape") {
      setHovered(null);
      if (isFullscreen) setIsFullscreen(false);
    }
  };

  const hoveredRoutes = hovered
    ? normalizedRoutes.filter((r) => r.nodeSet.has(hovered.node.id))
    : [];

  return (
    <div
      data-testid={isFullscreen ? "tree-canvas-fullscreen-shell" : "tree-canvas-stage"}
      className={cn(
        isFullscreen
          ? "fixed inset-0 z-50 flex flex-col bg-[var(--ds-bg-base)] p-3 sm:p-4"
          : "relative flex flex-col",
        className
      )}
    >
      <div
        ref={containerRef}
        tabIndex={0}
        role="application"
        aria-label="天赋树交互画布（方向键平移，+/- 缩放，0 重置视角）"
        data-testid="tree-canvas-viewport"
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => setHovered(null)}
        onDoubleClick={(e) => {
          if (!onToggleTarget) return;
          const hit = hitTestNodeAtClient(e.clientX, e.clientY);
          if (hit && hit.node.id !== startNodeId) {
            onToggleTarget(hit.node.id);
          }
        }}
        className={cn(
          "relative w-full max-w-full overflow-hidden overscroll-contain rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-base)] shadow-[var(--ds-shadow-panel)] touch-none select-none cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:shadow-[var(--ds-shadow-focus-gold)]",
          isFullscreen
            ? "flex-1 min-h-0"
            : (canvasHeightClassName ?? "h-[380px] sm:h-[480px] lg:h-[580px]")
        )}
      >
        <CornerOrnament position="top-left" size="sm" />
        <CornerOrnament position="top-right" size="sm" />
        <CornerOrnament position="bottom-left" size="sm" />
        <CornerOrnament position="bottom-right" size="sm" />

        <canvas ref={canvasRef} className="block h-full w-full" />

        {showToolbar ? (
          <div className="absolute right-3 top-3 z-20" onPointerDown={(e) => e.stopPropagation()}>
            <CanvasToolbar
              zoom={transform.zoom}
              minZoom={minZoom}
              maxZoom={maxZoom}
              showLabels={showAllLabels}
              isFullscreen={isFullscreen}
              hasRoutes={primaryRouteNodeSet.size > 0}
              onZoomIn={() => handleZoomBy(1.2)}
              onZoomOut={() => handleZoomBy(0.85)}
              onResetView={handleResetView}
              onFitRoutes={handleFitRoutes}
              onToggleLabels={() => setShowAllLabels((prev) => !prev)}
              onToggleFullscreen={() => setIsFullscreen((prev) => !prev)}
            />
          </div>
        ) : null}

        {showMiniMap ? (
          <div className="absolute bottom-3 right-3 z-20">
            <MiniMap
              graph={graph}
              transform={transform}
              viewportWidth={viewportSize.width}
              viewportHeight={viewportSize.height}
              routes={miniMapRoutes}
              startNodeId={startNodeId}
              inspectedNodeId={inspectedNodeId}
              onRecenter={handleMiniMapRecenter}
            />
          </div>
        ) : null}

        {/* Bottom-left compact telemetry & route legend */}
        <div
          className={cn(
            "pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)]/90 px-2 py-1 shadow-[var(--ds-shadow-card)] backdrop-blur-sm",
            showMiniMap ? "max-w-[calc(100%-172px)]" : "max-w-[calc(100%-24px)]"
          )}
        >
          <span
            data-testid="tree-canvas-telemetry"
            className="ds-type-numeric ds-type-caption whitespace-nowrap text-[11px] text-[var(--ds-text-secondary)]"
          >
            节点 {graph.nodes.length} · 边 {graph.edges.length} · {transform.zoom.toFixed(2)}x
          </span>
          {normalizedRoutes.map((route) => (
            <span
              key={route.id}
              title={route.label}
              className="inline-flex max-w-[116px] items-center gap-1 ds-type-caption text-[11px] text-[var(--ds-text-secondary)]"
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: `var(${ROUTE_SLOT_TOKEN_VAR[route.slot]})` }}
              />
              <span className="truncate">{route.label}</span>
            </span>
          ))}
        </div>

        {/* Accessible hover tooltip (TREE-009) */}
        {hovered ? (
          <div
            role="tooltip"
            aria-live="polite"
            data-testid="tree-canvas-hover-tooltip"
            style={{ left: hovered.left, top: hovered.top }}
            className="pointer-events-none absolute z-30 w-60 space-y-1.5 rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-elevated)]/95 p-2.5 shadow-[var(--ds-shadow-elevated)] backdrop-blur-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="ds-type-small font-semibold text-[var(--ds-gold-bright)] truncate">
                {hovered.node.name}
              </span>
              <span className="ds-type-numeric ds-type-caption shrink-0 text-[var(--ds-text-muted)]">
                #{hovered.node.id}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 ds-type-caption text-[var(--ds-text-secondary)]">
              <Tag tone="gold">{NODE_KIND_LABEL[hovered.node.kind]}</Tag>
              <span className="ds-type-numeric">消耗 {hovered.node.cost} 点</span>
            </div>

            {hovered.node.attributes.length > 0 ? (
              <ul className="space-y-0.5 border-t border-[var(--ds-border-subtle)] pt-1 ds-type-caption text-[var(--ds-text-primary)]">
                {hovered.node.attributes.slice(0, 3).map((attr) => (
                  <li key={`${attr.key}-${attr.label}`} className="truncate">
                    {attr.label}:{" "}
                    <span className="ds-type-numeric text-[var(--ds-gold-primary)]">
                      {attr.value}
                      {attr.unit ?? ""}
                    </span>
                  </li>
                ))}
              </ul>
            ) : hovered.node.description ? (
              <p className="ds-type-caption line-clamp-2 text-[var(--ds-text-secondary)]">
                {hovered.node.description}
              </p>
            ) : null}

            {hoveredRoutes.length > 0 ? (
              <div className="flex flex-wrap gap-1 pt-0.5">
                {hoveredRoutes.map((route) => (
                  <span
                    key={route.id}
                    className="inline-flex items-center gap-1 rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-1.5 py-0.5 ds-type-caption text-[11px] text-[var(--ds-text-primary)]"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: `var(${ROUTE_SLOT_TOKEN_VAR[route.slot]})` }}
                    />
                    {route.label}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
