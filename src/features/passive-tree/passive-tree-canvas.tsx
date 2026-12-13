"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Expand, Maximize2, Shrink, Tag, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PassiveEdgeArc, PassiveNode, PassiveTreeGraph } from "@/domain/passive-tree";
import { computeCanvasLabelPlacements } from "./canvas-label-layout";
import { computeCursorAnchoredWheelTransform } from "./canvas-wheel-zoom";
import { drawPassiveEdgePath } from "./canvas-edge-draw";

export interface FocusRequest {
  nodeId: string;
  seq: number;
}

export interface PassiveTreeCanvasProps {
  graph: PassiveTreeGraph;
  startNodeId: string;
  targetNodeIds: string[];
  routeNodeIds: Set<string>;
  routeEdgeKeys: Set<string>;
  highlightedNodeIds?: Set<string>;
  inspectedNodeId: string | null;
  focusRequest: FocusRequest | null;
  onSelectNode: (nodeId: string) => void;
  onToggleTarget?: (nodeId: string) => void;
}

interface ViewTransform {
  x: number;
  y: number;
  zoom: number;
}

const NODE_COLORS: Record<PassiveNode["kind"], string> = {
  class_start: "#34d399",
  keystone: "#f97316",
  notable: "#38bdf8",
  mastery: "#a855f7",
  jewel_socket: "#2dd4bf",
  small: "#a1a1aa",
};

const NODE_RADII: Record<PassiveNode["kind"], number> = {
  class_start: 12,
  keystone: 11,
  notable: 8.5,
  mastery: 8,
  jewel_socket: 7.5,
  small: 5.5,
};

function canonicalEdgeKey(a: string, b: string): string {
  return a < b ? `${a}<->${b}` : `${b}<->${a}`;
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

function computeFitTransform(
  graph: PassiveTreeGraph,
  width: number,
  height: number
): ViewTransform {
  if (graph.nodes.length === 0 || width <= 0 || height <= 0) {
    return { x: 0, y: 0, zoom: 1 };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const node of graph.nodes) {
    if (node.position.x < minX) minX = node.position.x;
    if (node.position.x > maxX) maxX = node.position.x;
    if (node.position.y < minY) minY = node.position.y;
    if (node.position.y > maxY) maxY = node.position.y;
  }

  const spanX = Math.max(80, maxX - minX);
  const spanY = Math.max(80, maxY - minY);
  const padding = 48;
  const availW = Math.max(80, width - padding * 2);
  const availH = Math.max(80, height - padding * 2);
  const zoom = Math.min(1.6, Math.max(0.06, Math.min(availW / spanX, availH / spanY)));

  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;

  return {
    x: -midX * zoom,
    y: -midY * zoom,
    zoom,
  };
}

/** Interactive HTML5 Canvas 2D passive tree renderer (ADR-005 / T02). */
export function PassiveTreeCanvas({
  graph,
  startNodeId,
  targetNodeIds,
  routeNodeIds,
  routeEdgeKeys,
  highlightedNodeIds,
  inspectedNodeId,
  focusRequest,
  onSelectNode,
  onToggleTarget,
}: PassiveTreeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchDistRef = useRef<number | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const gestureModeRef = useRef<"idle" | "tap-candidate" | "panning" | "pinching">("idle");
  const hasUserInteractedRef = useRef(false);

  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>({
    width: 640,
    height: 420,
  });
  const [transform, setTransform] = useState<ViewTransform>(() =>
    computeFitTransform(graph, 640, 420)
  );
  const [prevGraph, setPrevGraph] = useState(graph);
  const [prevFocusSeq, setPrevFocusSeq] = useState<number | null>(null);
  const [hovered, setHovered] = useState<{ node: PassiveNode; left: number; top: number } | null>(
    null
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showAllLabels, setShowAllLabels] = useState(false);

  if (graph !== prevGraph) {
    setPrevGraph(graph);
    setHovered(null);
    setTransform(computeFitTransform(graph, viewportSize.width, viewportSize.height));
  }

  useEffect(() => {
    hasUserInteractedRef.current = false;
  }, [graph]);

  const nodesById = useMemo(() => {
    const map = new Map<string, PassiveNode>();
    for (const node of graph.nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [graph.nodes]);

  const targetSet = useMemo(() => new Set(targetNodeIds), [targetNodeIds]);

  // Track container dimensions cleanly across breakpoints
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      setViewportSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height }
      );
      if (!hasUserInteractedRef.current && prevFocusSeq === null) {
        setTransform(computeFitTransform(graph, width, height));
      }
    };

    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [graph, prevFocusSeq]);

  if (focusRequest && focusRequest.seq !== prevFocusSeq) {
    setPrevFocusSeq(focusRequest.seq);
    const targetNode = nodesById.get(focusRequest.nodeId);
    if (targetNode) {
      const nextZoom = Math.max(transform.zoom, 0.85);
      setTransform({
        x: -targetNode.position.x * nextZoom,
        y: -targetNode.position.y * nextZoom,
        zoom: nextZoom,
      });
    }
  }

  const drawCanvas = useCallback(() => {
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

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#09090b";
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    const centerX = width / 2 + transform.x;
    const centerY = height / 2 + transform.y;
    ctx.translate(centerX, centerY);
    ctx.scale(transform.zoom, transform.zoom);

    const pad = 48 / Math.max(transform.zoom, 0.05);
    const minWorldX = -centerX / transform.zoom - pad;
    const maxWorldX = (width - centerX) / transform.zoom + pad;
    const minWorldY = -centerY / transform.zoom - pad;
    const maxWorldY = (height - centerY) / transform.zoom + pad;

    // 1. Base edges (batched)
    ctx.strokeStyle = "#3f3f46";
    ctx.lineWidth = Math.max(1, 1.4 / transform.zoom);
    ctx.beginPath();
    const highlightedEdges: Array<{
      ax: number;
      ay: number;
      bx: number;
      by: number;
      arc?: PassiveEdgeArc;
    }> = [];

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

      if (routeEdgeKeys.has(canonicalEdgeKey(edge.from, edge.to))) {
        highlightedEdges.push({
          ax: a.position.x,
          ay: a.position.y,
          bx: b.position.x,
          by: b.position.y,
          arc: edge.arc,
        });
      } else {
        drawPassiveEdgePath(ctx, a.position.x, a.position.y, b.position.x, b.position.y, edge.arc);
      }
    }
    ctx.stroke();

    // 2. Highlighted route edges
    if (highlightedEdges.length > 0) {
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = Math.max(2.4, 3.2 / transform.zoom);
      ctx.beginPath();
      for (const e of highlightedEdges) {
        drawPassiveEdgePath(ctx, e.ax, e.ay, e.bx, e.by, e.arc);
      }
      ctx.stroke();
    }

    // 3. Nodes with role rings
    for (const node of graph.nodes) {
      const { x, y } = node.position;
      if (x < minWorldX || x > maxWorldX || y < minWorldY || y > maxWorldY) {
        continue;
      }

      const radius = NODE_RADII[node.kind];
      const isStart = node.id === startNodeId;
      const isTarget = targetSet.has(node.id);
      const isRoute = routeNodeIds.has(node.id);
      const isInspected = node.id === inspectedNodeId;
      const hasClusterFilter = Boolean(highlightedNodeIds && highlightedNodeIds.size > 0);
      const isHighlighted = hasClusterFilter ? highlightedNodeIds!.has(node.id) : false;

      ctx.globalAlpha =
        hasClusterFilter && !isHighlighted && !isRoute && !isStart && !isTarget && !isInspected
          ? 0.25
          : 1;

      if (isHighlighted && !isRoute && !isStart && !isTarget) {
        ctx.beginPath();
        ctx.arc(x, y, radius + 4.5, 0, Math.PI * 2);
        ctx.strokeStyle = "#f472b6";
        ctx.lineWidth = Math.max(1.8, 2 / transform.zoom);
        ctx.stroke();
      }

      if (isRoute || isStart || isTarget) {
        ctx.beginPath();
        ctx.arc(x, y, radius + 3.5, 0, Math.PI * 2);
        ctx.strokeStyle = isStart ? "#10b981" : isTarget ? "#38bdf8" : "#f59e0b";
        ctx.lineWidth = Math.max(1.5, 2 / transform.zoom);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = isRoute ? "#fbbf24" : NODE_COLORS[node.kind];
      ctx.fill();

      if (isInspected || hovered?.node.id === node.id) {
        ctx.beginPath();
        ctx.arc(x, y, radius + 6, 0, Math.PI * 2);
        ctx.strokeStyle = isInspected ? "#fef08a" : "#e4e4e7";
        ctx.lineWidth = Math.max(1.8, (isInspected ? 2.2 : 1.6) / transform.zoom);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    }

    ctx.restore();

    // 4. Screen-space collision-free node labels (only selected/hovered by default; opt-in all labels)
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
      routeNodeIds,
      inspectedNodeId,
      hoveredNodeId: hovered?.node.id ?? null,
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
        traceRoundedRect(ctx, label.rect.x, label.rect.y, label.rect.width, label.rect.height, 6);
        ctx.fillStyle = isFocus ? "rgba(24, 24, 27, 0.94)" : "rgba(9, 9, 11, 0.84)";
        ctx.fill();
        ctx.strokeStyle = label.isInspected
          ? "#fef08a"
          : label.isHovered
            ? "#e4e4e7"
            : label.isTarget
              ? "rgba(56, 189, 248, 0.7)"
              : label.isStart
                ? "rgba(16, 185, 129, 0.7)"
                : "rgba(63, 63, 70, 0.9)";
        ctx.lineWidth = isFocus ? 1.2 : 1;
        ctx.stroke();

        ctx.font = `${isFocus ? 600 : 500} ${label.fontSize}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
        ctx.fillStyle = label.isInspected ? "#fef08a" : label.isHovered ? "#ffffff" : "#e4e4e7";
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
    routeEdgeKeys,
    routeNodeIds,
    showAllLabels,
    startNodeId,
    targetSet,
    transform,
    viewportSize,
  ]);

  const hitTestNodeAtClient = useCallback(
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
      const hitRadius = 18 / Math.max(transform.zoom, 0.2);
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
    [graph.nodes, transform]
  );

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    hasUserInteractedRef.current = true;
    setHovered(null);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic PointerEvents may not support setPointerCapture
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
            left: Math.min(Math.max(12, hit.localX + 14), Math.max(12, viewportSize.width - 236)),
            top: Math.min(Math.max(12, hit.localY + 14), Math.max(12, viewportSize.height - 108)),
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
          const nextZoom = Math.min(3, Math.max(0.06, t.zoom * ratio));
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
        onSelectNode(hit.node.id);
      }
    }

    if (activePointersRef.current.size === 0) {
      gestureModeRef.current = "idle";
      dragStartRef.current = null;
    }
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      hasUserInteractedRef.current = true;
      setHovered(null);
      const rect = el.getBoundingClientRect();
      setTransform((t) =>
        computeCursorAnchoredWheelTransform(t, e, rect, { minZoom: 0.06, maxZoom: 3 })
      );
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  useEffect(() => {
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

  return (
    <div
      data-testid={isFullscreen ? "passive-tree-fullscreen-shell" : undefined}
      className={
        isFullscreen ? "fixed inset-0 z-50 flex flex-col gap-2 bg-zinc-950 p-3 sm:p-4" : "space-y-2"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-2 sm:p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="zoom-in"
            className="min-h-[40px] px-2.5 sm:min-h-[36px] sm:px-3"
            onClick={() => {
              hasUserInteractedRef.current = true;
              setTransform((t) => ({ ...t, zoom: Math.min(3, Number((t.zoom * 1.2).toFixed(3))) }));
            }}
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden />
            <span>放大</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="zoom-out"
            className="min-h-[40px] px-2.5 sm:min-h-[36px] sm:px-3"
            onClick={() => {
              hasUserInteractedRef.current = true;
              setTransform((t) => ({
                ...t,
                zoom: Math.max(0.06, Number((t.zoom * 0.85).toFixed(3))),
              }));
            }}
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden />
            <span>缩小</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="zoom-reset"
            className="min-h-[40px] px-2.5 sm:min-h-[36px] sm:px-3"
            onClick={() => {
              hasUserInteractedRef.current = true;
              setTransform(computeFitTransform(graph, viewportSize.width, viewportSize.height));
            }}
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden />
            <span>重置视角</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant={isFullscreen ? "default" : "outline"}
            data-testid="toggle-canvas-fullscreen"
            aria-pressed={isFullscreen}
            className="min-h-[40px] px-2.5 sm:min-h-[36px] sm:px-3"
            onClick={() => setIsFullscreen((prev) => !prev)}
          >
            {isFullscreen ? (
              <Shrink className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <Expand className="h-3.5 w-3.5" aria-hidden />
            )}
            <span>{isFullscreen ? "退出全屏" : "全屏"}</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant={showAllLabels ? "default" : "outline"}
            data-testid="toggle-canvas-labels"
            aria-pressed={showAllLabels}
            className="min-h-[40px] px-2.5 sm:min-h-[36px] sm:px-3"
            onClick={() => setShowAllLabels((prev) => !prev)}
          >
            <Tag className="h-3.5 w-3.5" aria-hidden />
            <span>{showAllLabels ? "隐藏常驻标签" : "显示节点标签"}</span>
          </Button>
        </div>

        <span
          className="text-[11px] sm:text-xs tabular-nums text-zinc-400"
          data-testid="canvas-transform"
        >
          节点 {graph.nodes.length} · 边 {graph.edges.length} · x={Math.round(transform.x)} · y=
          {Math.round(transform.y)} · zoom={transform.zoom.toFixed(2)}
        </span>
      </div>

      <div
        ref={containerRef}
        data-testid="passive-tree-canvas-viewport"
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
        className={
          isFullscreen
            ? "relative flex-1 min-h-0 w-full max-w-full overflow-hidden overscroll-contain rounded-xl border border-zinc-800 bg-zinc-950 touch-none select-none cursor-grab active:cursor-grabbing"
            : "relative h-[340px] sm:h-[440px] lg:h-[520px] w-full max-w-full overflow-hidden overscroll-contain rounded-xl border border-zinc-800 bg-zinc-950 touch-none select-none cursor-grab active:cursor-grabbing"
        }
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
        {hovered ? (
          <div
            data-testid="canvas-hover-tooltip"
            style={{ left: hovered.left, top: hovered.top }}
            className="pointer-events-none absolute z-10 w-56 rounded-lg border border-zinc-700 bg-zinc-950/95 p-2.5 text-xs shadow-lg backdrop-blur-sm space-y-1"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-amber-300 truncate">{hovered.node.name}</span>
              <span className="text-[11px] text-zinc-400 shrink-0">#{hovered.node.id}</span>
            </div>
            <p className="text-[11px] text-zinc-400">
              {hovered.node.kind} · 代价 {hovered.node.cost} 点
            </p>
            {hovered.node.description ? (
              <p className="text-[11px] text-zinc-200 line-clamp-2">{hovered.node.description}</p>
            ) : null}
            <p className="text-[10px] text-sky-300">单击查看 · 双击设/取消目标</p>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          起点
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
          目标核心
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          规划路线
        </span>
        <span className="rounded-md bg-zinc-900/60 px-2.5 py-1 text-[11px] leading-snug text-zinc-400">
          拖拽平移 · 双指/滚轮缩放 · 单击查看 · 双击设目标
        </span>
      </div>
    </div>
  );
}
