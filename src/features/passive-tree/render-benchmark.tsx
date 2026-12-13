"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  generateSyntheticBenchmarkGraph,
  type PassiveNode,
  type PassiveTreeGraph,
} from "@/domain/passive-tree";
import { computeCursorAnchoredWheelTransform } from "./canvas-wheel-zoom";

type RendererMode = "canvas2d" | "svg";
type ScalePreset = 10 | 500 | 1600;
type BenchStatus = "idle" | "running" | "done";

interface ViewTransform {
  x: number;
  y: number;
  zoom: number;
}

interface BenchMetrics {
  renderMs: number;
  avgFrameMs: number;
  fps: number;
  domNodes: number;
  heapMb: string;
}

const PRESET_CONFIG: Record<ScalePreset, { rings: number; sectors: number; defaultZoom: number }> =
  {
    10: { rings: 2, sectors: 5, defaultZoom: 0.9 },
    500: { rings: 10, sectors: 50, defaultZoom: 0.38 },
    1600: { rings: 25, sectors: 64, defaultZoom: 0.19 },
  };

const NODE_COLORS: Record<PassiveNode["kind"], string> = {
  class_start: "#fbbf24",
  keystone: "#f97316",
  notable: "#38bdf8",
  mastery: "#a855f7",
  jewel_socket: "#10b981",
  small: "#a1a1aa",
};

const NODE_RADII: Record<PassiveNode["kind"], number> = {
  class_start: 11,
  keystone: 10,
  notable: 7.5,
  mastery: 7.5,
  jewel_socket: 7,
  small: 4.5,
};

function readHeapMb(): string {
  const perf = performance as Performance & { memory?: { usedJSHeapSize: number } };
  if (perf.memory && Number.isFinite(perf.memory.usedJSHeapSize)) {
    return (perf.memory.usedJSHeapSize / (1024 * 1024)).toFixed(1);
  }
  return "N/A";
}

export function RenderBenchmark() {
  const [renderer, setRenderer] = useState<RendererMode>("canvas2d");
  const [scale, setScale] = useState<ScalePreset>(1600);
  const [transform, setTransform] = useState<ViewTransform>({
    x: 0,
    y: 0,
    zoom: PRESET_CONFIG[1600].defaultZoom,
  });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [benchStatus, setBenchStatus] = useState<BenchStatus>("idle");
  const [metrics, setMetrics] = useState<BenchMetrics>({
    renderMs: 0,
    avgFrameMs: 0,
    fps: 0,
    domNodes: 0,
    heapMb: "N/A",
  });

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchDistRef = useRef<number | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const rafCancelRef = useRef<number | null>(null);

  const graph: PassiveTreeGraph = useMemo(() => {
    const cfg = PRESET_CONFIG[scale];
    return generateSyntheticBenchmarkGraph({ rings: cfg.rings, sectors: cfg.sectors });
  }, [scale]);

  const nodesById = useMemo(() => {
    const map = new Map<string, PassiveNode>();
    for (const node of graph.nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [graph]);

  const drawCanvas = useCallback(
    (view: ViewTransform) => {
      const canvas = canvasRef.current;
      const container = viewportRef.current;
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;

      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#09090b";
      ctx.fillRect(0, 0, width, height);

      const centerX = width / 2 + view.x;
      const centerY = height / 2 + view.y;
      ctx.translate(centerX, centerY);
      ctx.scale(view.zoom, view.zoom);

      // Compute world-space bounds for viewport culling
      const pad = 40 / Math.max(view.zoom, 0.05);
      const minWorldX = -centerX / view.zoom - pad;
      const maxWorldX = (width - centerX) / view.zoom + pad;
      const minWorldY = -centerY / view.zoom - pad;
      const maxWorldY = (height - centerY) / view.zoom + pad;

      // Render edges with bounding-box culling
      ctx.strokeStyle = "#3f3f46";
      ctx.lineWidth = Math.max(1, 1.2 / view.zoom);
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
        ctx.moveTo(a.position.x, a.position.y);
        ctx.lineTo(b.position.x, b.position.y);
      }
      ctx.stroke();

      // Render visible nodes
      for (const node of graph.nodes) {
        const { x, y } = node.position;
        if (x < minWorldX || x > maxWorldX || y < minWorldY || y > maxWorldY) {
          continue;
        }
        const radius = NODE_RADII[node.kind];
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = node.id === selectedNodeId ? "#fef08a" : NODE_COLORS[node.kind];
        ctx.fill();
        if (node.id === selectedNodeId) {
          ctx.lineWidth = 2.5 / Math.max(view.zoom, 0.2);
          ctx.strokeStyle = "#f59e0b";
          ctx.stroke();
        }
      }

      ctx.restore();
    },
    [graph.edges, graph.nodes, nodesById, selectedNodeId]
  );

  useEffect(() => {
    if (renderer === "canvas2d") {
      drawCanvas(transform);
    }
  }, [drawCanvas, renderer, transform]);

  useEffect(() => {
    const countDomNodes = () => {
      if (!viewportRef.current) return;
      const domNodes = viewportRef.current.querySelectorAll("*").length;
      setMetrics((prev) => (prev.domNodes === domNodes ? prev : { ...prev, domNodes }));
    };
    countDomNodes();
  }, [renderer, graph]);

  useEffect(() => {
    return () => {
      if (rafCancelRef.current !== null) {
        cancelAnimationFrame(rafCancelRef.current);
      }
    };
  }, []);

  const handleScaleChange = (nextScale: ScalePreset) => {
    setScale(nextScale);
    setSelectedNodeId(null);
    setTransform({ x: 0, y: 0, zoom: PRESET_CONFIG[nextScale].defaultZoom });
    setBenchStatus("idle");
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 1) {
      dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
      pinchDistRef.current = null;
    } else if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      pinchDistRef.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prev = activePointersRef.current.get(e.pointerId);
    if (!prev) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const prevDist = pinchDistRef.current;
      if (prevDist && prevDist > 0) {
        const ratio = dist / prevDist;
        setTransform((t) => ({
          ...t,
          zoom: Math.min(2.5, Math.max(0.08, t.zoom * ratio)),
        }));
      }
      pinchDistRef.current = dist;
      return;
    }

    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    if (dragStartRef.current) {
      const totalMove = Math.hypot(
        e.clientX - dragStartRef.current.x,
        e.clientY - dragStartRef.current.y
      );
      if (totalMove > 5) {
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

    // Canvas 2D spatial hit-testing on click (when pointer didn't drag)
    if (
      renderer === "canvas2d" &&
      dragStartRef.current &&
      !dragStartRef.current.moved &&
      viewportRef.current
    ) {
      const rect = viewportRef.current.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;
      const worldX = (localX - (rect.width / 2 + transform.x)) / transform.zoom;
      const worldY = (localY - (rect.height / 2 + transform.y)) / transform.zoom;

      let closest: PassiveNode | null = null;
      let bestDistSq = Infinity;
      const hitThreshold = 16 / Math.max(transform.zoom, 0.15);
      const hitThresholdSq = hitThreshold * hitThreshold;

      for (const node of graph.nodes) {
        const dx = node.position.x - worldX;
        const dy = node.position.y - worldY;
        const dSq = dx * dx + dy * dy;
        if (dSq <= hitThresholdSq && dSq < bestDistSq) {
          bestDistSq = dSq;
          closest = node;
        }
      }
      if (closest) {
        setSelectedNodeId(closest.id);
      }
    }

    if (activePointersRef.current.size === 0) {
      dragStartRef.current = null;
    }
  };

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = el.getBoundingClientRect();
      setTransform((t) =>
        computeCursorAnchoredWheelTransform(t, e, rect, { minZoom: 0.08, maxZoom: 2.5 })
      );
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  const runStressBenchmark = () => {
    if (rafCancelRef.current !== null) {
      cancelAnimationFrame(rafCancelRef.current);
    }

    setBenchStatus("running");
    const totalFrames = 60;
    const baseZoom = PRESET_CONFIG[scale].defaultZoom;
    let frame = 0;
    const startedAt = performance.now();

    const step = () => {
      frame++;
      const angle = (frame / totalFrames) * Math.PI * 2;
      const nextTransform: ViewTransform = {
        x: Math.round(Math.cos(angle) * 60),
        y: Math.round(Math.sin(angle) * 40),
        zoom: Number((baseZoom * (1 + 0.15 * Math.sin(angle))).toFixed(3)),
      };
      setTransform(nextTransform);

      if (frame < totalFrames) {
        rafCancelRef.current = requestAnimationFrame(step);
      } else {
        const totalMs = performance.now() - startedAt;
        const avgFrameMs = totalMs / totalFrames;
        const fps = avgFrameMs > 0 ? 1000 / avgFrameMs : 0;
        const domNodes = viewportRef.current ? viewportRef.current.querySelectorAll("*").length : 0;

        setMetrics({
          renderMs: Number(totalMs.toFixed(1)),
          avgFrameMs: Number(avgFrameMs.toFixed(2)),
          fps: Number(fps.toFixed(1)),
          domNodes,
          heapMb: readHeapMb(),
        });
        setBenchStatus("done");
        rafCancelRef.current = null;
      }
    };

    rafCancelRef.current = requestAnimationFrame(step);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-300">
          示例压测数据（非真实游戏数据）
        </span>
        <span className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs text-zinc-300">
          T01 渲染选型基准（{graph.nodes.length} 节点 / {graph.edges.length} 边）
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-400 mr-1">渲染器：</span>
          <Button
            type="button"
            size="sm"
            variant={renderer === "canvas2d" ? "default" : "outline"}
            data-testid="renderer-canvas2d"
            onClick={() => {
              setRenderer("canvas2d");
              setBenchStatus("idle");
            }}
          >
            Canvas 2D
          </Button>
          <Button
            type="button"
            size="sm"
            variant={renderer === "svg" ? "default" : "outline"}
            data-testid="renderer-svg"
            onClick={() => {
              setRenderer("svg");
              setBenchStatus("idle");
            }}
          >
            SVG DOM
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-400 mr-1">规模：</span>
          <Button
            type="button"
            size="sm"
            variant={scale === 10 ? "secondary" : "outline"}
            data-testid="scale-10"
            onClick={() => handleScaleChange(10)}
          >
            10 节点
          </Button>
          <Button
            type="button"
            size="sm"
            variant={scale === 500 ? "secondary" : "outline"}
            data-testid="scale-500"
            onClick={() => handleScaleChange(500)}
          >
            500 节点
          </Button>
          <Button
            type="button"
            size="sm"
            variant={scale === 1600 ? "secondary" : "outline"}
            data-testid="scale-1600"
            onClick={() => handleScaleChange(1600)}
          >
            1600 节点
          </Button>
          <Button
            type="button"
            size="sm"
            data-testid="run-bench"
            disabled={benchStatus === "running"}
            onClick={runStressBenchmark}
          >
            {benchStatus === "running" ? "压测中..." : "运行 60 帧平移缩放压测"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
          <p className="text-xs text-zinc-400">压测状态</p>
          <p className="mt-1 text-sm font-semibold text-zinc-100" data-testid="bench-status">
            {benchStatus}
          </p>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
          <p className="text-xs text-zinc-400">60 帧总耗时</p>
          <p className="mt-1 text-sm font-semibold text-zinc-100" data-testid="metric-render-ms">
            {metrics.renderMs} ms
          </p>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
          <p className="text-xs text-zinc-400">平均帧耗时 / FPS</p>
          <p className="mt-1 text-sm font-semibold text-zinc-100">
            <span data-testid="metric-avg-frame-ms">{metrics.avgFrameMs} ms</span>
            {" · "}
            <span data-testid="metric-fps">{metrics.fps} fps</span>
          </p>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
          <p className="text-xs text-zinc-400">视口 DOM 元素数</p>
          <p className="mt-1 text-sm font-semibold text-zinc-100" data-testid="metric-dom-nodes">
            {metrics.domNodes}
          </p>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 col-span-2 sm:col-span-1">
          <p className="text-xs text-zinc-400">JS 堆内存</p>
          <p className="mt-1 text-sm font-semibold text-zinc-100" data-testid="metric-heap-mb">
            {metrics.heapMb} MB
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
        <span>
          选中节点：
          <code className="text-amber-300" data-testid="selected-node">
            {selectedNodeId ?? "none"}
          </code>
        </span>
        <span data-testid="viewport-transform">
          x={Math.round(transform.x)}, y={Math.round(transform.y)}, zoom={transform.zoom.toFixed(2)}
        </span>
      </div>

      <div
        ref={viewportRef}
        data-testid="benchmark-viewport"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative h-[380px] sm:h-[460px] w-full max-w-full overflow-hidden overscroll-contain rounded-xl border border-zinc-800 bg-zinc-950 touch-none select-none cursor-grab active:cursor-grabbing"
      >
        {renderer === "canvas2d" ? (
          <canvas ref={canvasRef} className="block h-full w-full" />
        ) : (
          <svg className="block h-full w-full" viewBox="-400 -230 800 460">
            <g transform={`translate(${transform.x} ${transform.y}) scale(${transform.zoom})`}>
              {graph.edges.map((edge) => {
                const a = nodesById.get(edge.from);
                const b = nodesById.get(edge.to);
                if (!a || !b) return null;
                return (
                  <line
                    key={`${edge.from}-${edge.to}`}
                    x1={a.position.x}
                    y1={a.position.y}
                    x2={b.position.x}
                    y2={b.position.y}
                    stroke="#3f3f46"
                    strokeWidth={1.2 / Math.max(transform.zoom, 0.1)}
                  />
                );
              })}
              {graph.nodes.map((node) => (
                <circle
                  key={node.id}
                  cx={node.position.x}
                  cy={node.position.y}
                  r={NODE_RADII[node.kind]}
                  fill={node.id === selectedNodeId ? "#fef08a" : NODE_COLORS[node.kind]}
                  stroke={node.id === selectedNodeId ? "#f59e0b" : "none"}
                  strokeWidth={2}
                  onClick={() => setSelectedNodeId(node.id)}
                />
              ))}
            </g>
          </svg>
        )}
      </div>
    </div>
  );
}
