import type { PassiveGraphIndex } from "./graph";
import type { PathfindingEdge } from "./pathfinding";

export interface AStarOptions {
  /** Optional custom non-negative edge weight resolver; defaults to the graph edge weight. */
  getEdgeWeight?: (fromId: string, toId: string, baseWeight: number) => number;
  /**
   * Optional explicit heuristic scale (cost per unit Euclidean distance).
   * When omitted, derived automatically as an admissible & consistent lower bound
   * over graph edge weights and node (x, y) coordinates.
   */
  heuristicScale?: number;
}

export interface AStarPathResult {
  algorithm: "astar";
  reachable: boolean;
  unreachableTargets: string[];
  startNodeId: string;
  targetNodeIds: string[];
  selectedNodeIds: string[];
  selectedEdges: PathfindingEdge[];
  totalEdgeWeight: number;
  totalNodeCost: number;
  visitedCount: number;
  expandedCount: number;
  heuristicScale: number;
  elapsedMs: number;
}

interface HeapEntry {
  nodeId: string;
  g: number;
  h: number;
  f: number;
}

class AStarMinHeap {
  private readonly items: HeapEntry[] = [];

  get size(): number {
    return this.items.length;
  }

  push(item: HeapEntry): void {
    this.items.push(item);
    this.bubbleUp(this.items.length - 1);
  }

  pop(): HeapEntry | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0 && last !== undefined) {
      this.items[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  private isBetter(a: HeapEntry, b: HeapEntry): boolean {
    if (a.f !== b.f) return a.f < b.f;
    return a.h < b.h;
  }

  private bubbleUp(idx: number): void {
    let i = idx;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.isBetter(this.items[i], this.items[parent])) {
        const tmp = this.items[i];
        this.items[i] = this.items[parent];
        this.items[parent] = tmp;
        i = parent;
      } else {
        break;
      }
    }
  }

  private sinkDown(idx: number): void {
    let i = idx;
    const n = this.items.length;
    while (true) {
      const left = 2 * i + 1;
      const right = left + 1;
      let smallest = i;
      if (left < n && this.isBetter(this.items[left], this.items[smallest])) {
        smallest = left;
      }
      if (right < n && this.isBetter(this.items[right], this.items[smallest])) {
        smallest = right;
      }
      if (smallest === i) break;
      const tmp = this.items[i];
      this.items[i] = this.items[smallest];
      this.items[smallest] = tmp;
      i = smallest;
    }
  }
}

function nowMs(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function computeTotalNodeCost(index: PassiveGraphIndex, nodeIds: string[]): number {
  let total = 0;
  for (const id of nodeIds) {
    total += index.nodesById.get(id)?.cost ?? 0;
  }
  return total;
}

function emptyUnreachableAStarResult(
  startNodeId: string,
  goalNodeId: string,
  visitedCount: number,
  expandedCount: number,
  heuristicScale: number,
  startedAt: number
): AStarPathResult {
  return {
    algorithm: "astar",
    reachable: false,
    unreachableTargets: [goalNodeId],
    startNodeId,
    targetNodeIds: [goalNodeId],
    selectedNodeIds: [],
    selectedEdges: [],
    totalEdgeWeight: 0,
    totalNodeCost: 0,
    visitedCount,
    expandedCount,
    heuristicScale,
    elapsedMs: nowMs() - startedAt,
  };
}

/**
 * Compute an admissible & consistent Euclidean heuristic scale:
 *   scale <= min_{(u,v) in E, d(u,v) > 0} (w(u,v) / d(u,v))
 * Notice that when all positive-weight edges satisfy w >= minPositiveEdgeWeight
 * and Euclidean length <= maxEdgeLength, min(w / d) >= minPositiveEdgeWeight / maxEdgeLength
 * while guaranteeing h(u) - h(v) <= w(u, v) by the triangle inequality.
 * Returns 0 if any edge with positive Euclidean distance has zero weight.
 */
function computeAdmissibleHeuristicScale(
  index: PassiveGraphIndex,
  getEdgeWeight?: (fromId: string, toId: string, baseWeight: number) => number
): number {
  let minPositiveWeight = Infinity;
  let minRatio = Infinity;
  let hasZeroWeightSpan = false;

  for (const [fromId, edges] of index.adjacency.entries()) {
    const fromNode = index.nodesById.get(fromId);
    if (!fromNode) continue;

    for (const edge of edges) {
      const weight = getEdgeWeight ? getEdgeWeight(fromId, edge.to, edge.weight) : edge.weight;
      if (!Number.isFinite(weight) || weight < 0) {
        throw new Error(
          `findShortestPathAStar requires finite non-negative edge weights (got ${weight} on ${fromId} -> ${edge.to}).`
        );
      }

      const toNode = index.nodesById.get(edge.to);
      if (!toNode) continue;

      const dist = Math.hypot(
        fromNode.position.x - toNode.position.x,
        fromNode.position.y - toNode.position.y
      );

      if (dist > 0) {
        if (weight === 0) {
          hasZeroWeightSpan = true;
        } else {
          if (weight < minPositiveWeight) {
            minPositiveWeight = weight;
          }
          const ratio = weight / dist;
          if (ratio < minRatio) {
            minRatio = ratio;
          }
        }
      }
    }
  }

  if (hasZeroWeightSpan || !Number.isFinite(minPositiveWeight) || !Number.isFinite(minRatio)) {
    return 0;
  }

  // Slight epsilon guard prevents floating-point rounding from ever breaking consistency.
  return minRatio * (1 - 1e-12);
}

/**
 * ALG-004: Weighted A* shortest path from `startId` to `goalId`.
 * Uses an admissible Euclidean distance heuristic over node `(x, y)` coordinates
 * scaled to guarantee exact optimal cost matching Dijkstra.
 */
export function findShortestPathAStar(
  index: PassiveGraphIndex,
  startId: string,
  goalId: string,
  options: AStarOptions = {}
): AStarPathResult {
  const startedAt = nowMs();

  if (options.heuristicScale !== undefined) {
    if (!Number.isFinite(options.heuristicScale) || options.heuristicScale < 0) {
      throw new Error(
        `findShortestPathAStar heuristicScale must be a finite non-negative number (got ${options.heuristicScale}).`
      );
    }
  }

  const startNode = index.nodesById.get(startId);
  const goalNode = index.nodesById.get(goalId);
  if (!startNode || !goalNode) {
    return emptyUnreachableAStarResult(startId, goalId, 0, 0, 0, startedAt);
  }

  if (startId === goalId) {
    return {
      algorithm: "astar",
      reachable: true,
      unreachableTargets: [],
      startNodeId: startId,
      targetNodeIds: [goalId],
      selectedNodeIds: [startId],
      selectedEdges: [],
      totalEdgeWeight: 0,
      totalNodeCost: computeTotalNodeCost(index, [startId]),
      visitedCount: 1,
      expandedCount: 0,
      heuristicScale: options.heuristicScale ?? 0,
      elapsedMs: nowMs() - startedAt,
    };
  }

  const getEdgeWeight = options.getEdgeWeight;
  const heuristicScale =
    options.heuristicScale ?? computeAdmissibleHeuristicScale(index, getEdgeWeight);

  const goalX = goalNode.position.x;
  const goalY = goalNode.position.y;
  const heuristic = (nodeId: string): number => {
    if (heuristicScale === 0) return 0;
    const node = index.nodesById.get(nodeId);
    if (!node) return 0;
    return heuristicScale * Math.hypot(node.position.x - goalX, node.position.y - goalY);
  };

  const gScore = new Map<string, number>();
  const parent = new Map<string, { prev: string; weight: number }>();
  const closed = new Set<string>();
  const open = new AStarMinHeap();

  const startH = heuristic(startId);
  gScore.set(startId, 0);
  open.push({ nodeId: startId, g: 0, h: startH, f: startH });

  let expandedCount = 0;

  while (open.size > 0) {
    const current = open.pop();
    if (!current) break;

    if (closed.has(current.nodeId)) continue;
    const bestKnownG = gScore.get(current.nodeId);
    if (bestKnownG === undefined || current.g > bestKnownG) continue;

    if (current.nodeId === goalId) {
      const selectedEdges: PathfindingEdge[] = [];
      let cursor = goalId;
      while (cursor !== startId) {
        const step = parent.get(cursor);
        if (!step) break;
        selectedEdges.push({ from: step.prev, to: cursor, weight: step.weight });
        cursor = step.prev;
      }
      selectedEdges.reverse();
      const selectedNodeIds = [startId, ...selectedEdges.map((edge) => edge.to)];

      return {
        algorithm: "astar",
        reachable: true,
        unreachableTargets: [],
        startNodeId: startId,
        targetNodeIds: [goalId],
        selectedNodeIds,
        selectedEdges,
        totalEdgeWeight: current.g,
        totalNodeCost: computeTotalNodeCost(index, selectedNodeIds),
        visitedCount: gScore.size,
        expandedCount,
        heuristicScale,
        elapsedMs: nowMs() - startedAt,
      };
    }

    closed.add(current.nodeId);
    expandedCount++;

    const neighbors = index.adjacency.get(current.nodeId) ?? [];
    for (const edge of neighbors) {
      if (closed.has(edge.to)) continue;
      const weight = getEdgeWeight
        ? getEdgeWeight(current.nodeId, edge.to, edge.weight)
        : edge.weight;
      if (!Number.isFinite(weight) || weight < 0) {
        throw new Error(
          `findShortestPathAStar requires finite non-negative edge weights (got ${weight} on ${current.nodeId} -> ${edge.to}).`
        );
      }

      const tentativeG = current.g + weight;
      const prevG = gScore.get(edge.to);
      if (prevG === undefined || tentativeG < prevG) {
        gScore.set(edge.to, tentativeG);
        parent.set(edge.to, { prev: current.nodeId, weight });
        const h = heuristic(edge.to);
        open.push({ nodeId: edge.to, g: tentativeG, h, f: tentativeG + h });
      }
    }
  }

  return emptyUnreachableAStarResult(
    startId,
    goalId,
    gScore.size,
    expandedCount,
    heuristicScale,
    startedAt
  );
}
