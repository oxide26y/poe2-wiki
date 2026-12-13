import type { PassiveGraphIndex } from "./graph";

export type PathfindingAlgorithm = "bfs" | "dijkstra" | "steiner-mst" | "steiner-exact";

export interface PathfindingEdge {
  from: string;
  to: string;
  weight: number;
}

export interface PathfindingResult {
  algorithm: PathfindingAlgorithm;
  reachable: boolean;
  unreachableTargets: string[];
  startNodeId: string;
  targetNodeIds: string[];
  selectedNodeIds: string[];
  selectedEdges: PathfindingEdge[];
  totalEdgeWeight: number;
  totalNodeCost: number;
  elapsedMs: number;
}

export interface ExactSteinerOptions {
  maxNodes?: number;
  maxTerminals?: number;
}

function nowMs(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

class MinHeap<T> {
  private readonly items: T[] = [];
  private readonly compare: (a: T, b: T) => number;

  constructor(compare: (a: T, b: T) => number) {
    this.compare = compare;
  }

  get size(): number {
    return this.items.length;
  }

  push(item: T): void {
    this.items.push(item);
    this.bubbleUp(this.items.length - 1);
  }

  pop(): T | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0 && last !== undefined) {
      this.items[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  private bubbleUp(idx: number): void {
    let i = idx;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.compare(this.items[i], this.items[parent]) < 0) {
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
      if (left < n && this.compare(this.items[left], this.items[smallest]) < 0) {
        smallest = left;
      }
      if (right < n && this.compare(this.items[right], this.items[smallest]) < 0) {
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

function emptyUnreachableResult(
  algorithm: PathfindingAlgorithm,
  startNodeId: string,
  targetNodeIds: string[],
  unreachableTargets: string[],
  startedAt: number
): PathfindingResult {
  return {
    algorithm,
    reachable: false,
    unreachableTargets,
    startNodeId,
    targetNodeIds,
    selectedNodeIds: [],
    selectedEdges: [],
    totalEdgeWeight: 0,
    totalNodeCost: 0,
    elapsedMs: nowMs() - startedAt,
  };
}

function computeTotalNodeCost(index: PassiveGraphIndex, nodeIds: string[]): number {
  let total = 0;
  for (const id of nodeIds) {
    total += index.nodesById.get(id)?.cost ?? 0;
  }
  return total;
}

function canonicalEdgeKey(a: string, b: string): string {
  return a < b ? `${a}<->${b}` : `${b}<->${a}`;
}

/** Unweighted BFS shortest path (minimum hop count) from startNodeId to targetNodeId. */
export function shortestPathBfs(
  index: PassiveGraphIndex,
  startNodeId: string,
  targetNodeId: string
): PathfindingResult {
  const startedAt = nowMs();

  if (!index.nodesById.has(startNodeId) || !index.nodesById.has(targetNodeId)) {
    return emptyUnreachableResult("bfs", startNodeId, [targetNodeId], [targetNodeId], startedAt);
  }

  if (startNodeId === targetNodeId) {
    return {
      algorithm: "bfs",
      reachable: true,
      unreachableTargets: [],
      startNodeId,
      targetNodeIds: [targetNodeId],
      selectedNodeIds: [startNodeId],
      selectedEdges: [],
      totalEdgeWeight: 0,
      totalNodeCost: computeTotalNodeCost(index, [startNodeId]),
      elapsedMs: nowMs() - startedAt,
    };
  }

  const visited = new Set<string>([startNodeId]);
  const parent = new Map<string, { prev: string; weight: number }>();
  const queue: string[] = [startNodeId];
  let head = 0;
  let found = false;

  while (head < queue.length) {
    const current = queue[head++];
    if (current === targetNodeId) {
      found = true;
      break;
    }
    const neighbors = index.adjacency.get(current) ?? [];
    for (const edge of neighbors) {
      if (!visited.has(edge.to)) {
        visited.add(edge.to);
        parent.set(edge.to, { prev: current, weight: edge.weight });
        queue.push(edge.to);
      }
    }
  }

  if (!found) {
    return emptyUnreachableResult("bfs", startNodeId, [targetNodeId], [targetNodeId], startedAt);
  }

  const selectedNodeIds: string[] = [];
  const selectedEdges: PathfindingEdge[] = [];
  let totalEdgeWeight = 0;
  let cursor = targetNodeId;

  while (cursor !== startNodeId) {
    selectedNodeIds.push(cursor);
    const step = parent.get(cursor);
    if (!step) break;
    selectedEdges.push({ from: step.prev, to: cursor, weight: step.weight });
    totalEdgeWeight += step.weight;
    cursor = step.prev;
  }
  selectedNodeIds.push(startNodeId);
  selectedNodeIds.reverse();
  selectedEdges.reverse();

  return {
    algorithm: "bfs",
    reachable: true,
    unreachableTargets: [],
    startNodeId,
    targetNodeIds: [targetNodeId],
    selectedNodeIds,
    selectedEdges,
    totalEdgeWeight,
    totalNodeCost: computeTotalNodeCost(index, selectedNodeIds),
    elapsedMs: nowMs() - startedAt,
  };
}

interface DijkstraTree {
  dist: Map<string, number>;
  parent: Map<string, { prev: string; weight: number }>;
}

function runDijkstraFromSource(index: PassiveGraphIndex, sourceId: string): DijkstraTree {
  const dist = new Map<string, number>();
  const parent = new Map<string, { prev: string; weight: number }>();
  const heap = new MinHeap<{ nodeId: string; dist: number }>((a, b) => a.dist - b.dist);

  dist.set(sourceId, 0);
  heap.push({ nodeId: sourceId, dist: 0 });

  while (heap.size > 0) {
    const top = heap.pop();
    if (!top) break;
    const known = dist.get(top.nodeId);
    if (known === undefined || top.dist > known) continue;

    const neighbors = index.adjacency.get(top.nodeId) ?? [];
    for (const edge of neighbors) {
      const nextDist = top.dist + edge.weight;
      const prevDist = dist.get(edge.to);
      if (prevDist === undefined || nextDist < prevDist) {
        dist.set(edge.to, nextDist);
        parent.set(edge.to, { prev: top.nodeId, weight: edge.weight });
        heap.push({ nodeId: edge.to, dist: nextDist });
      }
    }
  }

  return { dist, parent };
}

function reconstructEdgesFromTree(
  tree: DijkstraTree,
  sourceId: string,
  targetId: string
): PathfindingEdge[] {
  const edges: PathfindingEdge[] = [];
  let cursor = targetId;
  while (cursor !== sourceId) {
    const step = tree.parent.get(cursor);
    if (!step) break;
    edges.push({ from: step.prev, to: cursor, weight: step.weight });
    cursor = step.prev;
  }
  edges.reverse();
  return edges;
}

/** Weighted Dijkstra shortest path (minimum total edge weight) from startNodeId to targetNodeId. */
export function shortestPathDijkstra(
  index: PassiveGraphIndex,
  startNodeId: string,
  targetNodeId: string
): PathfindingResult {
  const startedAt = nowMs();

  if (!index.nodesById.has(startNodeId) || !index.nodesById.has(targetNodeId)) {
    return emptyUnreachableResult(
      "dijkstra",
      startNodeId,
      [targetNodeId],
      [targetNodeId],
      startedAt
    );
  }

  if (startNodeId === targetNodeId) {
    return {
      algorithm: "dijkstra",
      reachable: true,
      unreachableTargets: [],
      startNodeId,
      targetNodeIds: [targetNodeId],
      selectedNodeIds: [startNodeId],
      selectedEdges: [],
      totalEdgeWeight: 0,
      totalNodeCost: computeTotalNodeCost(index, [startNodeId]),
      elapsedMs: nowMs() - startedAt,
    };
  }

  const tree = runDijkstraFromSource(index, startNodeId);
  const targetDist = tree.dist.get(targetNodeId);
  if (targetDist === undefined) {
    return emptyUnreachableResult(
      "dijkstra",
      startNodeId,
      [targetNodeId],
      [targetNodeId],
      startedAt
    );
  }

  const selectedEdges = reconstructEdgesFromTree(tree, startNodeId, targetNodeId);
  const selectedNodeIds = [startNodeId, ...selectedEdges.map((edge) => edge.to)];

  return {
    algorithm: "dijkstra",
    reachable: true,
    unreachableTargets: [],
    startNodeId,
    targetNodeIds: [targetNodeId],
    selectedNodeIds,
    selectedEdges,
    totalEdgeWeight: targetDist,
    totalNodeCost: computeTotalNodeCost(index, selectedNodeIds),
    elapsedMs: nowMs() - startedAt,
  };
}

function finalizeSteinerSubgraph(
  algorithm: PathfindingAlgorithm,
  index: PassiveGraphIndex,
  startNodeId: string,
  uniqueTargets: string[],
  terminalSet: Set<string>,
  candidateEdges: Map<string, PathfindingEdge>,
  startedAt: number
): PathfindingResult {
  // Build MST over the candidate subgraph rooted at startNodeId (Prim's algorithm)
  const subAdj = new Map<string, PathfindingEdge[]>();
  const addSubAdj = (u: string, v: string, weight: number): void => {
    let list = subAdj.get(u);
    if (!list) {
      list = [];
      subAdj.set(u, list);
    }
    list.push({ from: u, to: v, weight });
  };

  for (const edge of candidateEdges.values()) {
    addSubAdj(edge.from, edge.to, edge.weight);
    addSubAdj(edge.to, edge.from, edge.weight);
  }

  const inTree = new Set<string>([startNodeId]);
  const treeEdges: PathfindingEdge[] = [];
  const edgeHeap = new MinHeap<PathfindingEdge>((a, b) => a.weight - b.weight);

  for (const e of subAdj.get(startNodeId) ?? []) {
    edgeHeap.push(e);
  }

  while (edgeHeap.size > 0) {
    const best = edgeHeap.pop();
    if (!best) break;
    if (inTree.has(best.to)) continue;
    inTree.add(best.to);
    treeEdges.push(best);
    for (const next of subAdj.get(best.to) ?? []) {
      if (!inTree.has(next.to)) {
        edgeHeap.push(next);
      }
    }
  }

  // Iteratively prune degree-1 leaves that are not terminals
  const prunedAdj = new Map<string, Map<string, PathfindingEdge>>();
  const ensureNode = (id: string): Map<string, PathfindingEdge> => {
    let m = prunedAdj.get(id);
    if (!m) {
      m = new Map<string, PathfindingEdge>();
      prunedAdj.set(id, m);
    }
    return m;
  };

  ensureNode(startNodeId);
  for (const edge of treeEdges) {
    ensureNode(edge.from).set(edge.to, edge);
    ensureNode(edge.to).set(edge.from, { from: edge.to, to: edge.from, weight: edge.weight });
  }

  const pruneQueue: string[] = [];
  for (const [nodeId, neighbors] of prunedAdj.entries()) {
    if (neighbors.size === 1 && !terminalSet.has(nodeId)) {
      pruneQueue.push(nodeId);
    }
  }

  let head = 0;
  while (head < pruneQueue.length) {
    const leaf = pruneQueue[head++];
    if (terminalSet.has(leaf)) continue;
    const neighbors = prunedAdj.get(leaf);
    if (!neighbors || neighbors.size !== 1) continue;

    const [parentId] = neighbors.keys();
    prunedAdj.delete(leaf);
    const parentNeighbors = prunedAdj.get(parentId);
    if (parentNeighbors) {
      parentNeighbors.delete(leaf);
      if (parentNeighbors.size === 1 && !terminalSet.has(parentId)) {
        pruneQueue.push(parentId);
      }
    }
  }

  // Collect final unique nodes and edges via deterministic BFS from startNodeId
  const selectedNodeIds: string[] = [];
  const selectedEdges: PathfindingEdge[] = [];
  const visited = new Set<string>([startNodeId]);
  const bfsQueue: string[] = [startNodeId];
  let qHead = 0;
  let totalEdgeWeight = 0;

  while (qHead < bfsQueue.length) {
    const u = bfsQueue[qHead++];
    selectedNodeIds.push(u);
    const neighbors = prunedAdj.get(u);
    if (!neighbors) continue;
    for (const [v, edge] of neighbors.entries()) {
      if (!visited.has(v)) {
        visited.add(v);
        selectedEdges.push(edge);
        totalEdgeWeight += edge.weight;
        bfsQueue.push(v);
      }
    }
  }

  return {
    algorithm,
    reachable: true,
    unreachableTargets: [],
    startNodeId,
    targetNodeIds: uniqueTargets,
    selectedNodeIds,
    selectedEdges,
    totalEdgeWeight,
    totalNodeCost: computeTotalNodeCost(index, selectedNodeIds),
    elapsedMs: nowMs() - startedAt,
  };
}

/**
 * Multi-target Steiner tree 2-approximation (Kou-Markowsky-Berman MST on metric closure + leaf pruning).
 * Note: Returns a connected tree covering startNodeId and all targets, bounded by <= 2x global optimum,
 * but is not guaranteed to be globally optimal on all graphs.
 */
export function solveSteinerApproxMst(
  index: PassiveGraphIndex,
  startNodeId: string,
  targetNodeIds: string[]
): PathfindingResult {
  const startedAt = nowMs();
  const uniqueTargets = Array.from(new Set(targetNodeIds));
  const terminals = Array.from(new Set([startNodeId, ...uniqueTargets]));
  const terminalSet = new Set(terminals);

  if (!index.nodesById.has(startNodeId)) {
    return emptyUnreachableResult(
      "steiner-mst",
      startNodeId,
      uniqueTargets,
      uniqueTargets,
      startedAt
    );
  }

  const missingTargets = uniqueTargets.filter((id) => !index.nodesById.has(id));
  if (missingTargets.length > 0) {
    return emptyUnreachableResult(
      "steiner-mst",
      startNodeId,
      uniqueTargets,
      missingTargets,
      startedAt
    );
  }

  if (terminals.length === 1) {
    return {
      algorithm: "steiner-mst",
      reachable: true,
      unreachableTargets: [],
      startNodeId,
      targetNodeIds: uniqueTargets,
      selectedNodeIds: [startNodeId],
      selectedEdges: [],
      totalEdgeWeight: 0,
      totalNodeCost: computeTotalNodeCost(index, [startNodeId]),
      elapsedMs: nowMs() - startedAt,
    };
  }

  // Run Dijkstra from each terminal to construct the metric closure
  const trees = new Map<string, DijkstraTree>();
  const startTree = runDijkstraFromSource(index, startNodeId);
  trees.set(startNodeId, startTree);

  const unreachableTargets = uniqueTargets.filter((t) => startTree.dist.get(t) === undefined);
  if (unreachableTargets.length > 0) {
    return emptyUnreachableResult(
      "steiner-mst",
      startNodeId,
      uniqueTargets,
      unreachableTargets,
      startedAt
    );
  }

  if (terminals.length === 2) {
    const singleTarget = terminals[1];
    const edges = reconstructEdgesFromTree(startTree, startNodeId, singleTarget);
    const nodes = [startNodeId, ...edges.map((e) => e.to)];
    return {
      algorithm: "steiner-mst",
      reachable: true,
      unreachableTargets: [],
      startNodeId,
      targetNodeIds: uniqueTargets,
      selectedNodeIds: nodes,
      selectedEdges: edges,
      totalEdgeWeight: startTree.dist.get(singleTarget) ?? 0,
      totalNodeCost: computeTotalNodeCost(index, nodes),
      elapsedMs: nowMs() - startedAt,
    };
  }

  for (const terminal of terminals) {
    if (!trees.has(terminal)) {
      trees.set(terminal, runDijkstraFromSource(index, terminal));
    }
  }

  // Prim's MST over the complete terminal metric-closure graph
  const mstVisited = new Set<string>([startNodeId]);
  const metricMstEdges: Array<{ u: string; v: string; weight: number }> = [];
  const metricHeap = new MinHeap<{ u: string; v: string; weight: number }>(
    (a, b) => a.weight - b.weight
  );

  for (const v of terminals) {
    if (v === startNodeId) continue;
    const d = startTree.dist.get(v);
    if (d !== undefined) {
      metricHeap.push({ u: startNodeId, v, weight: d });
    }
  }

  while (metricHeap.size > 0 && mstVisited.size < terminals.length) {
    const best = metricHeap.pop();
    if (!best) break;
    if (mstVisited.has(best.v)) continue;
    mstVisited.add(best.v);
    metricMstEdges.push(best);

    const vTree = trees.get(best.v);
    if (!vTree) continue;
    for (const next of terminals) {
      if (mstVisited.has(next)) continue;
      const d = vTree.dist.get(next);
      if (d !== undefined) {
        metricHeap.push({ u: best.v, v: next, weight: d });
      }
    }
  }

  // Expand each metric MST edge back into original graph edges
  const candidateEdges = new Map<string, PathfindingEdge>();
  for (const pair of metricMstEdges) {
    const uTree = trees.get(pair.u);
    if (!uTree) continue;
    const pathEdges = reconstructEdgesFromTree(uTree, pair.u, pair.v);
    for (const edge of pathEdges) {
      const key = canonicalEdgeKey(edge.from, edge.to);
      const existing = candidateEdges.get(key);
      if (!existing || edge.weight < existing.weight) {
        candidateEdges.set(key, edge);
      }
    }
  }

  return finalizeSteinerSubgraph(
    "steiner-mst",
    index,
    startNodeId,
    uniqueTargets,
    terminalSet,
    candidateEdges,
    startedAt
  );
}

/**
 * Exact Dreyfus-Wagner dynamic programming solver for small verification graphs.
 * Guards against exponential blowup via maxNodes (default 128) and maxTerminals (default 9).
 */
export function solveSteinerExact(
  index: PassiveGraphIndex,
  startNodeId: string,
  targetNodeIds: string[],
  options: ExactSteinerOptions = {}
): PathfindingResult {
  const startedAt = nowMs();
  const maxNodes = options.maxNodes ?? 128;
  const maxTerminals = options.maxTerminals ?? 9;

  const uniqueTargets = Array.from(new Set(targetNodeIds));
  const terminals = Array.from(new Set([startNodeId, ...uniqueTargets]));
  const terminalSet = new Set(terminals);

  if (index.graph.nodes.length > maxNodes) {
    throw new Error(
      `solveSteinerExact exceeds maxNodes=${maxNodes} (graph has ${index.graph.nodes.length} nodes). Use solveSteinerApproxMst for large graphs.`
    );
  }
  if (terminals.length > maxTerminals) {
    throw new Error(
      `solveSteinerExact exceeds maxTerminals=${maxTerminals} (got ${terminals.length} terminals).`
    );
  }

  if (!index.nodesById.has(startNodeId)) {
    return emptyUnreachableResult(
      "steiner-exact",
      startNodeId,
      uniqueTargets,
      uniqueTargets,
      startedAt
    );
  }

  const missingTargets = uniqueTargets.filter((id) => !index.nodesById.has(id));
  if (missingTargets.length > 0) {
    return emptyUnreachableResult(
      "steiner-exact",
      startNodeId,
      uniqueTargets,
      missingTargets,
      startedAt
    );
  }

  if (terminals.length === 1) {
    return {
      algorithm: "steiner-exact",
      reachable: true,
      unreachableTargets: [],
      startNodeId,
      targetNodeIds: uniqueTargets,
      selectedNodeIds: [startNodeId],
      selectedEdges: [],
      totalEdgeWeight: 0,
      totalNodeCost: computeTotalNodeCost(index, [startNodeId]),
      elapsedMs: nowMs() - startedAt,
    };
  }

  const startTree = runDijkstraFromSource(index, startNodeId);
  const unreachableTargets = uniqueTargets.filter((t) => startTree.dist.get(t) === undefined);
  if (unreachableTargets.length > 0) {
    return emptyUnreachableResult(
      "steiner-exact",
      startNodeId,
      uniqueTargets,
      unreachableTargets,
      startedAt
    );
  }

  if (terminals.length === 2) {
    const singleTarget = terminals[1];
    const edges = reconstructEdgesFromTree(startTree, startNodeId, singleTarget);
    const nodes = [startNodeId, ...edges.map((e) => e.to)];
    return {
      algorithm: "steiner-exact",
      reachable: true,
      unreachableTargets: [],
      startNodeId,
      targetNodeIds: uniqueTargets,
      selectedNodeIds: nodes,
      selectedEdges: edges,
      totalEdgeWeight: startTree.dist.get(singleTarget) ?? 0,
      totalNodeCost: computeTotalNodeCost(index, nodes),
      elapsedMs: nowMs() - startedAt,
    };
  }

  // All-pairs shortest paths via per-vertex Dijkstra (fast for V <= 128)
  const vertexIds = index.graph.nodes.map((n) => n.id);
  const n = vertexIds.length;
  const vertexIndex = new Map<string, number>();
  vertexIds.forEach((id, i) => vertexIndex.set(id, i));

  const treesByVertexIdx: DijkstraTree[] = new Array(n);
  const distMatrix: number[][] = Array.from({ length: n }, () => new Array(n).fill(Infinity));

  for (let u = 0; u < n; u++) {
    const tree = runDijkstraFromSource(index, vertexIds[u]);
    treesByVertexIdx[u] = tree;
    for (const [vId, d] of tree.dist.entries()) {
      const v = vertexIndex.get(vId);
      if (v !== undefined) {
        distMatrix[u][v] = d;
      }
    }
  }

  const k = terminals.length;
  const terminalVertexIdx = terminals.map((id) => vertexIndex.get(id)!);
  const numMasks = 1 << k;

  const dp: number[][] = Array.from({ length: numMasks }, () => new Array(n).fill(Infinity));
  const bestSplit: number[][] = Array.from({ length: numMasks }, () => new Array(n).fill(-1));
  const bestReroot: number[][] = Array.from({ length: numMasks }, () => new Array(n).fill(-1));

  // Base cases: single-terminal subsets
  for (let i = 0; i < k; i++) {
    const mask = 1 << i;
    const tIdx = terminalVertexIdx[i];
    for (let v = 0; v < n; v++) {
      dp[mask][v] = distMatrix[tIdx][v];
    }
  }

  // Group masks by popcount so smaller subsets are always computed first
  const masksBySize: number[][] = Array.from({ length: k + 1 }, () => []);
  for (let mask = 1; mask < numMasks; mask++) {
    let bits = 0;
    for (let b = 0; b < k; b++) {
      if ((mask & (1 << b)) !== 0) bits++;
    }
    masksBySize[bits].push(mask);
  }

  const gRow = new Array<number>(n);

  for (let size = 2; size <= k; size++) {
    for (const mask of masksBySize[size]) {
      const lsb = mask & -mask;

      // 1. Merge two disjoint proper subsets A and (mask ^ A) at vertex u
      for (let u = 0; u < n; u++) {
        let minMerge = Infinity;
        let bestA = -1;
        for (let sub = (mask - 1) & mask; sub > 0; sub = (sub - 1) & mask) {
          if ((sub & lsb) === 0) continue; // symmetry break: A contains lsb
          const other = mask ^ sub;
          if (other === 0) continue;
          const cost = dp[sub][u] + dp[other][u];
          if (cost < minMerge) {
            minMerge = cost;
            bestA = sub;
          }
        }
        gRow[u] = minMerge;
        bestSplit[mask][u] = bestA;
      }

      // 2. Reroot from u to v via shortest path dist[u][v]
      for (let v = 0; v < n; v++) {
        let minVal = Infinity;
        let bestU = -1;
        for (let u = 0; u < n; u++) {
          const val = gRow[u] + distMatrix[u][v];
          if (val < minVal) {
            minVal = val;
            bestU = u;
          }
        }
        dp[mask][v] = minVal;
        bestReroot[mask][v] = bestU;
      }
    }
  }

  // Reconstruct exact Steiner edges from FULL_MASK rooted at terminal 0 (startNodeId)
  const fullMask = numMasks - 1;
  const startVIdx = terminalVertexIdx[0];
  const candidateEdges = new Map<string, PathfindingEdge>();

  const addShortestPath = (uIdx: number, vIdx: number): void => {
    if (uIdx === vIdx) return;
    const edges = reconstructEdgesFromTree(
      treesByVertexIdx[uIdx],
      vertexIds[uIdx],
      vertexIds[vIdx]
    );
    for (const edge of edges) {
      const key = canonicalEdgeKey(edge.from, edge.to);
      const existing = candidateEdges.get(key);
      if (!existing || edge.weight < existing.weight) {
        candidateEdges.set(key, edge);
      }
    }
  };

  const traceDp = (mask: number, vIdx: number): void => {
    if ((mask & (mask - 1)) === 0) {
      // Single terminal in mask
      const bitIndex = Math.round(Math.log2(mask));
      addShortestPath(terminalVertexIdx[bitIndex], vIdx);
      return;
    }

    const uIdx = bestReroot[mask][vIdx];
    if (uIdx < 0) return;
    addShortestPath(uIdx, vIdx);

    const splitA = bestSplit[mask][uIdx];
    if (splitA <= 0) return;
    const splitB = mask ^ splitA;
    traceDp(splitA, uIdx);
    traceDp(splitB, uIdx);
  };

  traceDp(fullMask, startVIdx);

  return finalizeSteinerSubgraph(
    "steiner-exact",
    index,
    startNodeId,
    uniqueTargets,
    terminalSet,
    candidateEdges,
    startedAt
  );
}
