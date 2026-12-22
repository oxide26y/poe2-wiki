import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildGraphIndex,
  searchPassiveNodes,
  shortestPathBfs,
  shortestPathDijkstra,
  type PassiveTreeGraph,
} from "@/domain/passive-tree";
import { findShortestPathAStar } from "@/domain/passive-tree/astar";

function loadOfficialGraph(): PassiveTreeGraph {
  const filePath = path.resolve(process.cwd(), "data/passive-tree/poe2-1.0.0.json");
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as PassiveTreeGraph;
}

describe("ALG-004 findShortestPathAStar", () => {
  it("matches Dijkstra optimal cost on weighted graphs where BFS chooses fewer hops", () => {
    const graph: PassiveTreeGraph = {
      metadata: {
        schemaVersion: "1.0.0",
        gameVersion: "SAMPLE-UNVERIFIED",
        dataRevision: 1,
        updatedAt: "2026-12-15",
        status: "sample",
        isSample: true,
        sources: [{ name: "A* Weighted Fixture" }],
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
    const astar = findShortestPathAStar(index, "start", "goal");

    expect(bfs.totalEdgeWeight).toBe(10);
    expect(astar.algorithm).toBe("astar");
    expect(astar.reachable).toBe(true);
    expect(astar.totalEdgeWeight).toBe(dijkstra.totalEdgeWeight);
    expect(astar.totalEdgeWeight).toBe(3);
    expect(astar.selectedNodeIds).toEqual(["start", "light_1", "light_2", "goal"]);
    expect(astar.totalNodeCost).toBe(3);
    expect(astar.heuristicScale).toBeGreaterThan(0);
  });

  it("handles start===goal, missing nodes, disconnected targets, and zero-weight cycles", () => {
    const graph: PassiveTreeGraph = {
      metadata: {
        schemaVersion: "1.0.0",
        gameVersion: "SAMPLE-UNVERIFIED",
        dataRevision: 1,
        updatedAt: "2026-12-15",
        status: "sample",
        isSample: true,
        sources: [{ name: "A* Edge Case Fixture" }],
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
          position: { x: 5, y: 0 },
          cost: 1,
          attributes: [],
          tags: [],
        },
        {
          id: "c",
          name: "C",
          kind: "small",
          position: { x: 10, y: 0 },
          cost: 1,
          attributes: [],
          tags: [],
        },
        {
          id: "isolated",
          name: "Iso",
          kind: "notable",
          position: { x: 100, y: 100 },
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

    const selfResult = findShortestPathAStar(index, "a", "a");
    expect(selfResult.reachable).toBe(true);
    expect(selfResult.selectedNodeIds).toEqual(["a"]);
    expect(selfResult.totalEdgeWeight).toBe(0);
    expect(selfResult.totalNodeCost).toBe(0);

    const zeroCycle = findShortestPathAStar(index, "a", "c");
    expect(zeroCycle.reachable).toBe(true);
    expect(zeroCycle.totalEdgeWeight).toBe(0);
    expect(zeroCycle.heuristicScale).toBe(0);

    const disconnected = findShortestPathAStar(index, "a", "isolated");
    expect(disconnected.reachable).toBe(false);
    expect(disconnected.unreachableTargets).toEqual(["isolated"]);

    const missing = findShortestPathAStar(index, "a", "nonexistent");
    expect(missing.reachable).toBe(false);
    expect(missing.unreachableTargets).toEqual(["nonexistent"]);

    expect(() => findShortestPathAStar(index, "a", "c", { heuristicScale: -1 })).toThrow();
    expect(() => findShortestPathAStar(index, "a", "c", { getEdgeWeight: () => -2 })).toThrow();
  });

  it("supports custom positive edge weight multipliers while matching custom-weighted shortest path", () => {
    const raw = fs.readFileSync(
      path.resolve(process.cwd(), "data/passive-tree/sample-graph.json"),
      "utf8"
    );
    const graph = JSON.parse(raw) as PassiveTreeGraph;
    const index = buildGraphIndex(graph);

    const weighted = findShortestPathAStar(index, "n_start_a", "n_notable_3", {
      getEdgeWeight: (_from, _to, base) => base * 2,
    });
    const base = findShortestPathAStar(index, "n_start_a", "n_notable_3");

    expect(weighted.reachable).toBe(true);
    expect(weighted.totalEdgeWeight).toBe(base.totalEdgeWeight * 2);
  });

  it("matches Dijkstra optimal cost and runs fast on the 4,481-node official PoE2 passive tree", () => {
    const graph = loadOfficialGraph();
    expect(graph.nodes).toHaveLength(4481);
    const index = buildGraphIndex(graph);

    const warriorStart = graph.classStarts.find((cs) => cs.classId === "warrior");
    const rangerStart = graph.classStarts.find((cs) => cs.classId === "ranger");
    const zealot = searchPassiveNodes(graph, "Zealot's Oath", 5).find(
      (n) => n.name === "Zealot's Oath"
    );
    const shock = searchPassiveNodes(graph, "Shock Chance", 5)[0];

    expect(warriorStart).toBeDefined();
    expect(rangerStart).toBeDefined();
    expect(zealot).toBeDefined();
    expect(shock).toBeDefined();

    const pairs: Array<[string, string]> = [
      [warriorStart!.startNodeId, zealot!.id],
      [warriorStart!.startNodeId, shock!.id],
      [rangerStart!.startNodeId, zealot!.id],
    ];

    for (const [startId, goalId] of pairs) {
      const dijkstra = shortestPathDijkstra(index, startId, goalId);
      const astar = findShortestPathAStar(index, startId, goalId);

      expect(astar.reachable).toBe(dijkstra.reachable);
      expect(astar.totalEdgeWeight).toBeCloseTo(dijkstra.totalEdgeWeight, 9);
      expect(astar.selectedNodeIds[0]).toBe(startId);
      expect(astar.selectedNodeIds[astar.selectedNodeIds.length - 1]).toBe(goalId);
      expect(astar.selectedEdges).toHaveLength(astar.selectedNodeIds.length - 1);
      expect(astar.heuristicScale).toBeGreaterThan(0);
      expect(astar.expandedCount).toBeLessThanOrEqual(graph.nodes.length);
      expect(astar.elapsedMs).toBeLessThan(200);
    }
  });
});
