"use client";

import * as React from "react";
import { DESKTOP_COLOR_TOKENS } from "@/design-system/tokens";
import type { PassiveTreeGraph } from "@/domain/passive-tree";
import { cn } from "@/lib/utils";

export type RouteSlot = "a" | "b" | "c" | "d";

export interface TreeViewTransform {
  x: number;
  y: number;
  zoom: number;
}

export interface TreeRouteOverlay {
  id: string;
  label?: string;
  slot: RouteSlot;
  visible?: boolean;
  nodeIds: ReadonlySet<string> | readonly string[];
  edgeKeys?: ReadonlySet<string> | readonly string[];
}

export const MINI_MAP_WIDTH = 132;
export const MINI_MAP_HEIGHT = 96;

export const ROUTE_SLOT_TOKEN_VAR: Record<RouteSlot, string> = {
  a: "--ds-route-a",
  b: "--ds-route-b",
  c: "--ds-route-c",
  d: "--ds-route-d",
};

const TOKEN_HEX_MAP = new Map<string, string>(
  DESKTOP_COLOR_TOKENS.map((token) => [token.cssVar, token.hex])
);

/**
 * Resolve a `--ds-*` CSS variable from the active `.ds-theme` / `:root` element
 * for HTML5 Canvas 2D drawing, falling back to the canonical token hex spec.
 */
export function resolveDsCanvasColor(
  el: HTMLElement | null,
  cssVar: string,
  fallbackCssVar?: string
): string {
  if (typeof window !== "undefined" && el) {
    const computed = window.getComputedStyle(el).getPropertyValue(cssVar).trim();
    if (computed) return computed;
  }
  return (
    TOKEN_HEX_MAP.get(cssVar) ??
    (fallbackCssVar ? TOKEN_HEX_MAP.get(fallbackCssVar) : undefined) ??
    "currentColor"
  );
}

interface GraphBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  midX: number;
  midY: number;
  scale: number;
}

function computeMiniMapBounds(graph: PassiveTreeGraph, width: number, height: number): GraphBounds {
  if (graph.nodes.length === 0) {
    return { minX: -100, maxX: 100, minY: -100, maxY: 100, midX: 0, midY: 0, scale: 1 };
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

  const padding = 8;
  const spanX = Math.max(40, maxX - minX);
  const spanY = Math.max(40, maxY - minY);
  const availW = Math.max(16, width - padding * 2);
  const availH = Math.max(16, height - padding * 2);

  return {
    minX,
    maxX,
    minY,
    maxY,
    midX: (minX + maxX) / 2,
    midY: (minY + maxY) / 2,
    scale: Math.min(availW / spanX, availH / spanY),
  };
}

export interface MiniMapProps {
  graph: PassiveTreeGraph;
  transform: TreeViewTransform;
  viewportWidth: number;
  viewportHeight: number;
  routes?: readonly TreeRouteOverlay[];
  startNodeId?: string;
  inspectedNodeId?: string | null;
  onRecenter: (worldX: number, worldY: number) => void;
  width?: number;
  height?: number;
  className?: string;
}

/**
 * TREE-011: 132x96px live Canvas 2D minimap plotting passive nodes,
 * `--ds-route-a..d` route overlays, current viewport rectangle, and click-to-recenter.
 */
export function MiniMap({
  graph,
  transform,
  viewportWidth,
  viewportHeight,
  routes = [],
  startNodeId,
  inspectedNodeId,
  onRecenter,
  width = MINI_MAP_WIDTH,
  height = MINI_MAP_HEIGHT,
  className,
}: MiniMapProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const isScrubbingRef = React.useRef(false);

  const bounds = React.useMemo(
    () => computeMiniMapBounds(graph, width, height),
    [graph, width, height]
  );

  const nodesById = React.useMemo(() => {
    const map = new Map<string, (typeof graph.nodes)[number]>();
    for (const node of graph.nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [graph]);

  const drawMiniMap = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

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
    const nodeMuted = resolveDsCanvasColor(host, "--ds-text-muted");
    const goldPrimary = resolveDsCanvasColor(host, "--ds-gold-primary");
    const goldBright = resolveDsCanvasColor(host, "--ds-gold-bright");
    const successColor = resolveDsCanvasColor(host, "--ds-success");

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = bgBase;
    ctx.fillRect(0, 0, width, height);

    const toMiniX = (wx: number) => width / 2 + (wx - bounds.midX) * bounds.scale;
    const toMiniY = (wy: number) => height / 2 + (wy - bounds.midY) * bounds.scale;

    // 1. Plot passive nodes
    ctx.fillStyle = nodeMuted;
    ctx.globalAlpha = 0.55;
    for (const node of graph.nodes) {
      const mx = toMiniX(node.position.x);
      const my = toMiniY(node.position.y);
      ctx.fillRect(mx - 0.75, my - 0.75, 1.5, 1.5);
    }
    ctx.globalAlpha = 1;

    // 2. Plot visible --ds-route-a..d overlays
    for (let i = routes.length - 1; i >= 0; i--) {
      const route = routes[i];
      if (route.visible === false) continue;
      const routeColor = resolveDsCanvasColor(host, ROUTE_SLOT_TOKEN_VAR[route.slot]);
      ctx.fillStyle = routeColor;
      for (const nodeId of route.nodeIds) {
        const node = nodesById.get(nodeId);
        if (!node) continue;
        const mx = toMiniX(node.position.x);
        const my = toMiniY(node.position.y);
        ctx.beginPath();
        ctx.arc(mx, my, 1.75, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Plot start & inspected markers
    if (startNodeId) {
      const startNode = nodesById.get(startNodeId);
      if (startNode) {
        ctx.fillStyle = successColor;
        ctx.beginPath();
        ctx.arc(toMiniX(startNode.position.x), toMiniY(startNode.position.y), 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (inspectedNodeId) {
      const inspectedNode = nodesById.get(inspectedNodeId);
      if (inspectedNode) {
        ctx.strokeStyle = goldBright;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(
          toMiniX(inspectedNode.position.x),
          toMiniY(inspectedNode.position.y),
          3.25,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
    }

    // 4. Current viewport rectangle
    if (viewportWidth > 0 && viewportHeight > 0 && transform.zoom > 0) {
      const worldLeft = -(viewportWidth / 2 + transform.x) / transform.zoom;
      const worldRight = (viewportWidth / 2 - transform.x) / transform.zoom;
      const worldTop = -(viewportHeight / 2 + transform.y) / transform.zoom;
      const worldBottom = (viewportHeight / 2 - transform.y) / transform.zoom;

      const rx = toMiniX(worldLeft);
      const ry = toMiniY(worldTop);
      const rw = Math.max(6, toMiniX(worldRight) - rx);
      const rh = Math.max(6, toMiniY(worldBottom) - ry);

      ctx.save();
      ctx.fillStyle = goldPrimary;
      ctx.globalAlpha = 0.14;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.globalAlpha = 0.92;
      ctx.strokeStyle = goldPrimary;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.restore();
    }
  }, [
    bounds,
    graph.nodes,
    height,
    inspectedNodeId,
    nodesById,
    routes,
    startNodeId,
    transform,
    viewportHeight,
    viewportWidth,
    width,
  ]);

  React.useEffect(() => {
    drawMiniMap();
  }, [drawMiniMap]);

  const recenterFromClient = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const localX = Math.min(Math.max(0, clientX - rect.left), rect.width || width);
    const localY = Math.min(Math.max(0, clientY - rect.top), rect.height || height);
    const ratioX = (rect.width || width) > 0 ? (localX / (rect.width || width)) * width : localX;
    const ratioY =
      (rect.height || height) > 0 ? (localY / (rect.height || height)) * height : localY;

    const worldX = bounds.midX + (ratioX - width / 2) / bounds.scale;
    const worldY = bounds.midY + (ratioY - height / 2) / bounds.scale;
    onRecenter(worldX, worldY);
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="天赋树小地图（点击重定位视角）"
      data-testid="tree-mini-map"
      style={{ width, height }}
      onPointerDown={(e) => {
        e.stopPropagation();
        isScrubbingRef.current = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Synthetic PointerEvents may not implement setPointerCapture
        }
        recenterFromClient(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!isScrubbingRef.current) return;
        e.stopPropagation();
        recenterFromClient(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (isScrubbingRef.current) {
          e.stopPropagation();
          isScrubbingRef.current = false;
        }
      }}
      onPointerCancel={() => {
        isScrubbingRef.current = false;
      }}
      className={cn(
        "relative select-none overflow-hidden rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-base)]/95 shadow-[var(--ds-shadow-elevated)] cursor-crosshair",
        className
      )}
    >
      <canvas ref={canvasRef} width={width} height={height} className="block h-full w-full" />
      <span className="pointer-events-none absolute left-1.5 top-1 ds-type-caption text-[10px] leading-none text-[var(--ds-gold-muted)]">
        缩略图
      </span>
    </div>
  );
}
