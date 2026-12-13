import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildGraphIndex,
  generateSyntheticBenchmarkGraph,
  shortestPathBfs,
  shortestPathDijkstra,
  solveSteinerApproxMst,
  solveSteinerExact,
  validatePassiveTreeGraph,
  type PassiveTreeGraph,
} from "@/domain/passive-tree";

function isConnectedCoveringTargets(
  selectedNodeIds: string[],
  selectedEdges: Array<{ from: string; to: string }>,
  startNodeId: string,
  targets: string[]
): boolean {
  const nodeSet = new Set(selectedNodeIds);
  if (!nodeSet.has(startNodeId)) return false;
  for (const t of targets) {
    if (!nodeSet.has(t)) return false;
  }

  const adj = new Map<string, string[]>();
  for (const id of nodeSet) adj.set(id, []);
  for (const e of selectedEdges) {
    adj.get(e.from)?.push(e.to);
    adj.get(e.to)?.push(e.from);
  }

  const visited = new Set<string>([startNodeId]);
  const queue = [startNodeId];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const next of adj.get(curr) ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return visited.size === nodeSet.size;
}

describe("A01 passive tree pathfinding algorithms", () => {
  it("distinguishes BFS (minimum hops) from Dijkstra (minimum total edge weight)", () => {
    const graph: PassiveTreeGraph = {
      metadata: {
        schemaVersion: "1.0.0",
        gameVersion: "SAMPLE-UNVERIFIED",
        dataRevision: 1,
        updatedAt: "2026-12-13",
        status: "sample",
        isSample: true,
        sources: [{ name: "Weighted Unit Fixture" }],
      },
      classStarts: [{ classId: "c1", name: "C1", startNodeId: "start" }],
      nodes: [
        {
          id: "start",
          name: "Start",
          kind: "class_start",
          position: { x: 0, y: 0 },
          cost: 0,
          attributes: [],
          tags: [],
        },
        {
          id: "heavy_mid",
          name: "Heavy",
          kind: "small",
          position: { x: 10, y: 0 },
          cost: 1,
          attributes: [],
          tags: [],
        },
        {
          id: "light_1",
          name: "L1",
          kind: "small",
          position: { x: 0, y: 10 },
          cost: 1,
          attributes: [],
          tags: [],
        },
        {
          id: "light_2",
          name: "L2",
          kind: "small",
          position: { x: 10, y: 10 },
          cost: 1,
          attributes: [],
          tags: [],
        },
        {
          id: "goal",
          name: "Goal",
          kind: "notable",
          position: { x: 20, y: 0 },
          cost: 1,
          attributes: [],
          tags: [],
        },
      ],
      edges: [
        { from: "start", to: "heavy_mid", bidirectional: true, weight: 5 },
        { from: "heavy_mid", to: "goal", bidirectional: true, weight: 5 },
        { from: "start", to: "light_1", bidirectional: true, weight: 1 },
        { from: "light_1", to: "light_2", bidirectional: true, weight: 1 },
        { from: "light_2", to: "goal", bidirectional: true, weight: 1 },
      ],
    };

    const index = buildGraphIndex(graph);
    const bfs = shortestPathBfs(index, "start", "goal");
    const dijkstra = shortestPathDijkstra(index, "start", "goal");

    expect(bfs.reachable).toBe(true);
    expect(bfs.selectedNodeIds).toEqual(["start", "heavy_mid", "goal"]);
    expect(bfs.totalEdgeWeight).toBe(10);

    expect(dijkstra.reachable).toBe(true);
    expect(dijkstra.selectedNodeIds).toEqual(["start", "light_1", "light_2", "goal"]);
    expect(dijkstra.totalEdgeWeight).toBe(3);
  });

  it("matches or stays within 2x of exact Steiner optimum on data/passive-tree/sample-graph.json", () => {
    const raw = fs.readFileSync(
      path.resolve(process.cwd(), "data/passive-tree/sample-graph.json"),
      "utf8"
    );
    const graph = JSON.parse(raw) as PassiveTreeGraph;
    const index = buildGraphIndex(graph);
    const targets = ["n_notable_1", "n_notable_2", "n_notable_3"];

    const approx = solveSteinerApproxMst(index, "n_start_a", targets);
    const exact = solveSteinerExact(index, "n_start_a", targets);

    expect(approx.reachable).toBe(true);
    expect(exact.reachable).toBe(true);
    expect(
      isConnectedCoveringTargets(approx.selectedNodeIds, approx.selectedEdges, "n_start_a", targets)
    ).toBe(true);
    expect(
      isConnectedCoveringTargets(exact.selectedNodeIds, exact.selectedEdges, "n_start_a", targets)
    ).toBe(true);

    // Shared nodes counted once: totalNodeCost equals sum of unique selected nodes
    const uniqueNodeCost = approx.selectedNodeIds.reduce(
      (sum, id) => sum + (index.nodesById.get(id)?.cost ?? 0),
      0
    );
    expect(approx.totalNodeCost).toBe(uniqueNodeCost);
    expect(approx.totalEdgeWeight).toBeGreaterThanOrEqual(exact.totalEdgeWeight);
    expect(approx.totalEdgeWeight).toBeLessThanOrEqual(exact.totalEdgeWeight * 2);
  });

  it("demonstrates non-global-optimal gap of MST 2-approx vs exact Dreyfus-Wagner (4 vs 3)", () => {
    const graph: PassiveTreeGraph = {
      metadata: {
        schemaVersion: "1.0.0",
        gameVersion: "SAMPLE-UNVERIFIED",
        dataRevision: 1,
        updatedAt: "2026-12-13",
        status: "sample",
        isSample: true,
        sources: [{ name: "Steiner Counterexample" }],
      },
      classStarts: [{ classId: "cx", name: "Start", startNodeId: "t0" }],
      nodes: [
        {
          id: "t0",
          name: "T0",
          kind: "class_start",
          position: { x: 0, y: 0 },
          cost: 0,
          attributes: [],
          tags: [],
        },
        {
          id: "t1",
          name: "T1",
          kind: "notable",
          position: { x: 10, y: 0 },
          cost: 1,
          attributes: [],
          tags: [],
        },
        {
          id: "t2",
          name: "T2",
          kind: "notable",
          position: { x: 5, y: 8 },
          cost: 1,
          attributes: [],
          tags: [],
        },
        {
          id: "r01",
          name: "R01",
          kind: "small",
          position: { x: 5, y: -2 },
          cost: 1,
          attributes: [],
          tags: [],
        },
        {
          id: "r12",
          name: "R12",
          kind: "small",
          position: { x: 9, y: 5 },
          cost: 1,
          attributes: [],
          tags: [],
        },
        {
          id: "hub",
          name: "Hub",
          kind: "keystone",
          position: { x: 5, y: 3 },
          cost: 1,
          attributes: [],
          tags: [],
        },
      ],
      edges: [
        { from: "t0", to: "r01", bidirectional: true, weight: 1 },
        { from: "r01", to: "t1", bidirectional: true, weight: 1 },
        { from: "t1", to: "r12", bidirectional: true, weight: 1 },
        { from: "r12", to: "t2", bidirectional: true, weight: 1 },
        { from: "t0", to: "hub", bidirectional: true, weight: 1 },
        { from: "t1", to: "hub", bidirectional: true, weight: 1 },
        { from: "t2", to: "hub", bidirectional: true, weight: 1 },
      ],
    };

    const index = buildGraphIndex(graph);
    const exact = solveSteinerExact(index, "t0", ["t1", "t2"]);
    const approx = solveSteinerApproxMst(index, "t0", ["t1", "t2"]);

    expect(exact.reachable).toBe(true);
    expect(exact.totalEdgeWeight).toBe(3);
    expect(exact.selectedNodeIds).toContain("hub");

    expect(approx.reachable).toBe(true);
    expect(approx.totalEdgeWeight).toBe(4);
    expect(approx.totalEdgeWeight).toBeLessThanOrEqual(exact.totalEdgeWeight * 2);
  });

  it("handles start===target, zero-weight cycles, missing nodes, and disconnected graphs", () => {
    const graph: PassiveTreeGraph = {
      metadata: {
        schemaVersion: "1.0.0",
        gameVersion: "SAMPLE-UNVERIFIED",
        dataRevision: 1,
        updatedAt: "2026-12-13",
        status: "sample",
        isSample: true,
        sources: [{ name: "Edge Case Fixture" }],
      },
      classStarts: [{ classId: "c1", name: "C1", startNodeId: "a" }],
      nodes: [
        {
          id: "a",
          name: "A",
          kind: "class_start",
          position: { x: 0, y: 0 },
          cost: 0,
          attributes: [],
          tags: [],
        },
        {
          id: "b",
          name: "B",
          kind: "small",
          position: { x: 1, y: 0 },
          cost: 1,
          attributes: [],
          tags: [],
        },
        {
          id: "c",
          name: "C",
          kind: "small",
          position: { x: 1, y: 1 },
          cost: 1,
          attributes: [],
          tags: [],
        },
        {
          id: "isolated",
          name: "Isolated",
          kind: "notable",
          position: { x: 50, y: 50 },
          cost: 1,
          attributes: [],
          tags: [],
        },
      ],
      edges: [
        { from: "a", to: "b", bidirectional: true, weight: 0 },
        { from: "b", to: "c", bidirectional: true, weight: 0 },
        { from: "c", to: "a", bidirectional: true, weight: 1 },
      ],
    };

    const index = buildGraphIndex(graph);

    const selfBfs = shortestPathBfs(index, "a", "a");
    expect(selfBfs.reachable).toBe(true);
    expect(selfBfs.selectedNodeIds).toEqual(["a"]);
    expect(selfBfs.totalNodeCost).toBe(0);

    const zeroCycleDij = shortestPathDijkstra(index, "a", "c");
    expect(zeroCycleDij.reachable).toBe(true);
    expect(zeroCycleDij.totalEdgeWeight).toBe(0);

    const disconnectedSteiner = solveSteinerApproxMst(index, "a", ["b", "isolated"]);
    expect(disconnectedSteiner.reachable).toBe(false);
    expect(disconnectedSteiner.unreachableTargets).toEqual(["isolated"]);

    const missingTarget = solveSteinerExact(index, "a", ["does_not_exist"]);
    expect(missingTarget.reachable).toBe(false);
    expect(missingTarget.unreachableTargets).toEqual(["does_not_exist"]);
  });

  it("generates a valid 1,600-node synthetic graph and solves 5-target Steiner approximation", () => {
    const graph = generateSyntheticBenchmarkGraph({ rings: 25, sectors: 64 });
    const validation = validatePassiveTreeGraph(graph);
    expect(validation.ok).toBe(true);
    expect(graph.nodes).toHaveLength(1600);
    expect(graph.metadata.isSample).toBe(true);
    expect(graph.metadata.status).toBe("sample");

    const index = buildGraphIndex(graph);
    const targets = [
      "bench_r8_s6",
      "bench_r13_s10",
      "bench_r24_s16",
      "bench_r18_s42",
      "bench_r24_s48",
    ];
    const result = solveSteinerApproxMst(index, "bench_r0_s0", targets);

    expect(result.reachable).toBe(true);
    expect(
      isConnectedCoveringTargets(
        result.selectedNodeIds,
        result.selectedEdges,
        "bench_r0_s0",
        targets
      )
    ).toBe(true);
    expect(result.selectedNodeIds.length).toBeGreaterThanOrEqual(targets.length + 1);
  });
});
