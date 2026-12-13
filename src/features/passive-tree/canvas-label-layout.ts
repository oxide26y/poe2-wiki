import type { PassiveNode, PassiveNodeKind } from "@/domain/passive-tree";

export interface LabelRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CanvasLabelPlacement {
  nodeId: string;
  text: string;
  fontSize: number;
  rect: LabelRect;
  textX: number;
  textY: number;
  isInspected: boolean;
  isHovered: boolean;
  isTarget: boolean;
  isStart: boolean;
}

export interface ComputeLabelPlacementsInput {
  nodes: ReadonlyArray<PassiveNode>;
  viewportWidth: number;
  viewportHeight: number;
  centerX: number;
  centerY: number;
  zoom: number;
  nodeRadii: Record<PassiveNodeKind, number>;
  startNodeId: string;
  targetNodeIds: ReadonlySet<string>;
  routeNodeIds: ReadonlySet<string>;
  inspectedNodeId: string | null;
  hoveredNodeId: string | null;
  showAllLabels: boolean;
  measureTextWidth: (text: string, fontSize: number) => number;
}

const DEFAULT_MAX_LABEL_CHARS = 18;
const LABEL_GAP_PX = 4;
const VIEWPORT_MARGIN_PX = 4;

/** Truncate overly long passive node titles unless currently focused/hovered. */
export function truncateLabel(text: string, maxChars = DEFAULT_MAX_LABEL_CHARS): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) {
    return trimmed;
  }
  return `${trimmed.slice(0, Math.max(1, maxChars - 1))}…`;
}

function rectsOverlap(a: LabelRect, b: LabelRect, pad = 0): boolean {
  return (
    a.x - pad < b.x + b.width &&
    a.x + a.width + pad > b.x &&
    a.y - pad < b.y + b.height &&
    a.y + a.height + pad > b.y
  );
}

function computeOverlapArea(a: LabelRect, b: LabelRect): number {
  const ix = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
  const iy = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
  return ix * iy;
}

function isInsideViewport(rect: LabelRect, width: number, height: number): boolean {
  return (
    rect.x >= VIEWPORT_MARGIN_PX &&
    rect.y >= VIEWPORT_MARGIN_PX &&
    rect.x + rect.width <= width - VIEWPORT_MARGIN_PX &&
    rect.y + rect.height <= height - VIEWPORT_MARGIN_PX
  );
}

function clampRectToViewport(rect: LabelRect, width: number, height: number): LabelRect {
  const maxX = Math.max(VIEWPORT_MARGIN_PX, width - VIEWPORT_MARGIN_PX - rect.width);
  const maxY = Math.max(VIEWPORT_MARGIN_PX, height - VIEWPORT_MARGIN_PX - rect.height);
  return {
    x: Math.min(Math.max(VIEWPORT_MARGIN_PX, rect.x), maxX),
    y: Math.min(Math.max(VIEWPORT_MARGIN_PX, rect.y), maxY),
    width: rect.width,
    height: rect.height,
  };
}

function computePriority(
  node: PassiveNode,
  isHovered: boolean,
  isInspected: boolean,
  isStart: boolean,
  isTarget: boolean,
  isRoute: boolean
): number {
  if (isHovered) return 600;
  if (isInspected) return 500;
  if (isStart || isTarget) return 400;
  if (node.kind === "keystone") return 300;
  if (isRoute) return 250;
  if (node.kind !== "small") return 200;
  return 100;
}

/**
 * Compute collision-free screen-space pill label placements for passive tree nodes.
 * - When `showAllLabels === false` (default): only `inspectedNodeId` and `hoveredNodeId` render.
 * - When `showAllLabels === true`: filters `small` nodes unless focused/zoomed (`>= 1.8`),
 *   sorts by importance, tries `bottom -> top -> right -> left`, and culls overlaps.
 */
export function computeCanvasLabelPlacements(
  input: ComputeLabelPlacementsInput
): CanvasLabelPlacement[] {
  const {
    nodes,
    viewportWidth,
    viewportHeight,
    centerX,
    centerY,
    zoom,
    nodeRadii,
    startNodeId,
    targetNodeIds,
    routeNodeIds,
    inspectedNodeId,
    hoveredNodeId,
    showAllLabels,
    measureTextWidth,
  } = input;

  if (viewportWidth <= 0 || viewportHeight <= 0 || nodes.length === 0) {
    return [];
  }

  interface RankedNode {
    node: PassiveNode;
    sx: number;
    sy: number;
    screenRadius: number;
    isHovered: boolean;
    isInspected: boolean;
    isStart: boolean;
    isTarget: boolean;
    isRoute: boolean;
    priority: number;
  }

  const ranked: RankedNode[] = [];
  const visibleNodeCircleRects: Array<{ id: string; rect: LabelRect }> = [];

  for (const node of nodes) {
    const sx = centerX + node.position.x * zoom;
    const sy = centerY + node.position.y * zoom;
    const screenRadius = Math.max(3, nodeRadii[node.kind] * zoom);

    if (
      sx + screenRadius < -40 ||
      sx - screenRadius > viewportWidth + 40 ||
      sy + screenRadius < -40 ||
      sy - screenRadius > viewportHeight + 40
    ) {
      continue;
    }

    if (showAllLabels) {
      visibleNodeCircleRects.push({
        id: node.id,
        rect: {
          x: sx - screenRadius,
          y: sy - screenRadius,
          width: screenRadius * 2,
          height: screenRadius * 2,
        },
      });
    }

    const isHovered = node.id === hoveredNodeId;
    const isInspected = node.id === inspectedNodeId;
    const isStart = node.id === startNodeId;
    const isTarget = targetNodeIds.has(node.id);
    const isRoute = routeNodeIds.has(node.id);

    if (!showAllLabels) {
      if (!isHovered && !isInspected) {
        continue;
      }
    } else {
      if (node.kind === "small" && !isHovered && !isInspected && zoom < 1.8) {
        continue;
      }
      if (
        nodes.length > 40 &&
        zoom < 0.55 &&
        !isHovered &&
        !isInspected &&
        !isStart &&
        !isTarget &&
        !isRoute
      ) {
        continue;
      }
    }

    ranked.push({
      node,
      sx,
      sy,
      screenRadius,
      isHovered,
      isInspected,
      isStart,
      isTarget,
      isRoute,
      priority: computePriority(node, isHovered, isInspected, isStart, isTarget, isRoute),
    });
  }

  ranked.sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    return a.node.id < b.node.id ? -1 : a.node.id > b.node.id ? 1 : 0;
  });

  const placed: CanvasLabelPlacement[] = [];

  for (const item of ranked) {
    const isFocus = item.isHovered || item.isInspected;
    const text = isFocus ? item.node.name : truncateLabel(item.node.name);
    if (!text) continue;

    const fontSize =
      isFocus || item.node.kind === "keystone" || item.node.kind === "class_start" ? 12 : 11;
    const padX = 7;
    const padY = 3;
    const textWidth = measureTextWidth(text, fontSize);
    const width = Math.ceil(textWidth + padX * 2);
    const height = fontSize + padY * 2;
    const offset = item.screenRadius + 6;

    const candidates: LabelRect[] = [
      // bottom
      { x: Math.round(item.sx - width / 2), y: Math.round(item.sy + offset), width, height },
      // top
      {
        x: Math.round(item.sx - width / 2),
        y: Math.round(item.sy - offset - height),
        width,
        height,
      },
      // right
      { x: Math.round(item.sx + offset), y: Math.round(item.sy - height / 2), width, height },
      // left
      {
        x: Math.round(item.sx - offset - width),
        y: Math.round(item.sy - height / 2),
        width,
        height,
      },
    ];

    let chosen: LabelRect | null = null;
    for (const candidate of candidates) {
      if (!isInsideViewport(candidate, viewportWidth, viewportHeight)) {
        continue;
      }
      const hitsPlaced = placed.some((p) => rectsOverlap(candidate, p.rect, LABEL_GAP_PX));
      if (hitsPlaced) {
        continue;
      }
      if (showAllLabels && !isFocus) {
        const hitsNodeCircle = visibleNodeCircleRects.some(
          (c) => c.id !== item.node.id && rectsOverlap(candidate, c.rect, 2)
        );
        if (hitsNodeCircle) {
          continue;
        }
      }
      chosen = candidate;
      break;
    }

    if (!chosen && isFocus) {
      let bestRect = clampRectToViewport(candidates[0], viewportWidth, viewportHeight);
      let bestOverlap = Infinity;
      for (const candidate of candidates) {
        const clamped = clampRectToViewport(candidate, viewportWidth, viewportHeight);
        const overlap = placed.reduce((sum, p) => sum + computeOverlapArea(clamped, p.rect), 0);
        if (overlap < bestOverlap) {
          bestOverlap = overlap;
          bestRect = clamped;
          if (overlap === 0) break;
        }
      }
      chosen = bestRect;
    }

    if (!chosen) {
      continue;
    }

    placed.push({
      nodeId: item.node.id,
      text,
      fontSize,
      rect: chosen,
      textX: chosen.x + chosen.width / 2,
      textY: chosen.y + chosen.height / 2,
      isInspected: item.isInspected,
      isHovered: item.isHovered,
      isTarget: item.isTarget,
      isStart: item.isStart,
    });
  }

  return placed;
}
