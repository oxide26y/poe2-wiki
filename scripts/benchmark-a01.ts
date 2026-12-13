import fs from "node:fs/promises";
import path from "node:path";
import {
  buildGraphIndex,
  generateSyntheticBenchmarkGraph,
  shortestPathBfs,
  shortestPathDijkstra,
  solveSteinerApproxMst,
  solveSteinerExact,
  validatePassiveTreeGraph,
  type PassiveTreeGraph,
} from "../src/domain/passive-tree";

function createSteinerCounterexampleGraph(): PassiveTreeGraph {
  // Classic Steiner hub counterexample:
  // Terminals: t0 (start), t1, t2.
  // Direct pairwise terminal distances = 2 (via rim nodes r01, r12, r02 with edges of weight 1).
  // Shared central hub `hub` connects directly to t0, t1, t2 with weight 1 each -> Exact Steiner = 3.
  // Metric-closure MST sees only terminal pairs of weight 2 -> picks two pairs -> MST 2-approx = 4 (+33.3%).
  return {
    metadata: {
      schemaVersion: "1.0.0",
      gameVersion: "SAMPLE-UNVERIFIED",
      dataRevision: 1,
      updatedAt: "2026-12-13",
      status: "sample",
      isSample: true,
      sources: [{ name: "A01 Steiner Counterexample Fixture" }],
    },
    classStarts: [{ classId: "cx", name: "Counterexample Start", startNodeId: "t0" }],
    nodes: [
      {
        id: "t0",
        name: "Terminal 0",
        kind: "class_start",
        position: { x: 0, y: 0 },
        cost: 0,
        attributes: [],
        tags: ["sample"],
      },
      {
        id: "t1",
        name: "Terminal 1",
        kind: "notable",
        position: { x: 100, y: 0 },
        cost: 1,
        attributes: [],
        tags: ["sample"],
      },
      {
        id: "t2",
        name: "Terminal 2",
        kind: "notable",
        position: { x: 50, y: 86 },
        cost: 1,
        attributes: [],
        tags: ["sample"],
      },
      {
        id: "r01",
        name: "Rim 0-1",
        kind: "small",
        position: { x: 50, y: -15 },
        cost: 1,
        attributes: [],
        tags: ["sample"],
      },
      {
        id: "r12",
        name: "Rim 1-2",
        kind: "small",
        position: { x: 85, y: 50 },
        cost: 1,
        attributes: [],
        tags: ["sample"],
      },
      {
        id: "hub",
        name: "Steiner Hub",
        kind: "keystone",
        position: { x: 50, y: 30 },
        cost: 1,
        attributes: [],
        tags: ["sample"],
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
}

async function main(): Promise<void> {
  // 1. Sample 10-node graph from repository
  const sampleRaw = await fs.readFile(
    path.join(process.cwd(), "data", "passive-tree", "sample-graph.json"),
    "utf8"
  );
  const sampleGraph = JSON.parse(sampleRaw) as PassiveTreeGraph;
  const sampleIndex = buildGraphIndex(sampleGraph);

  console.log("=== 1. Sample Graph (10 nodes, 11 edges) ===");
  const sBfs = shortestPathBfs(sampleIndex, "n_start_a", "n_notable_2");
  const sDij = shortestPathDijkstra(sampleIndex, "n_start_a", "n_notable_2");
  const sApprox3 = solveSteinerApproxMst(sampleIndex, "n_start_a", [
    "n_notable_1",
    "n_notable_2",
    "n_notable_3",
  ]);
  const sExact3 = solveSteinerExact(sampleIndex, "n_start_a", [
    "n_notable_1",
    "n_notable_2",
    "n_notable_3",
  ]);
  const sApprox4 = solveSteinerApproxMst(sampleIndex, "n_start_a", [
    "n_notable_1",
    "n_notable_2",
    "n_notable_3",
    "n_keystone_center",
  ]);
  const sExact4 = solveSteinerExact(sampleIndex, "n_start_a", [
    "n_notable_1",
    "n_notable_2",
    "n_notable_3",
    "n_keystone_center",
  ]);

  for (const r of [sBfs, sDij, sApprox3, sExact3, sApprox4, sExact4]) {
    console.log(
      `[${r.algorithm}] targets=${r.targetNodeIds.length} nodes=${r.selectedNodeIds.length} edgeWeight=${r.totalEdgeWeight.toFixed(2)} nodeCost=${r.totalNodeCost} time=${r.elapsedMs.toFixed(3)}ms`
    );
  }

  // 2. Non-global-optimal Steiner counterexample
  console.log("\n=== 2. Non-Global-Optimal Steiner Counterexample (6 nodes) ===");
  const cxGraph = createSteinerCounterexampleGraph();
  const cxIndex = buildGraphIndex(cxGraph);
  const cxApprox = solveSteinerApproxMst(cxIndex, "t0", ["t1", "t2"]);
  const cxExact = solveSteinerExact(cxIndex, "t0", ["t1", "t2"]);
  const gapPct =
    ((cxApprox.totalEdgeWeight - cxExact.totalEdgeWeight) / cxExact.totalEdgeWeight) * 100;
  console.log(
    `[steiner-exact] nodes=${cxExact.selectedNodeIds.length} edgeWeight=${cxExact.totalEdgeWeight.toFixed(2)} time=${cxExact.elapsedMs.toFixed(3)}ms`
  );
  console.log(
    `[steiner-mst]   nodes=${cxApprox.selectedNodeIds.length} edgeWeight=${cxApprox.totalEdgeWeight.toFixed(2)} time=${cxApprox.elapsedMs.toFixed(3)}ms gap=+${gapPct.toFixed(1)}%`
  );

  // 3. Synthetic 1,600-node scale benchmark (25 rings x 64 sectors)
  console.log("\n=== 3. Synthetic 1,600-Node Benchmark (rings=25, sectors=64) ===");
  const benchGraph = generateSyntheticBenchmarkGraph({ rings: 25, sectors: 64 });
  const benchValidation = validatePassiveTreeGraph(benchGraph);
  if (!benchValidation.ok) {
    throw new Error("Synthetic benchmark graph failed schema validation");
  }
  const benchIndex = buildGraphIndex(benchGraph);
  console.log(
    `Graph validated: nodes=${benchGraph.nodes.length}, edges=${benchGraph.edges.length}, isSample=${benchGraph.metadata.isSample}`
  );

  const bBfs = shortestPathBfs(benchIndex, "bench_r0_s0", "bench_r24_s16");
  const bDij = shortestPathDijkstra(benchIndex, "bench_r0_s0", "bench_r24_s16");
  const bApprox3 = solveSteinerApproxMst(benchIndex, "bench_r0_s0", [
    "bench_r13_s10",
    "bench_r24_s16",
    "bench_r18_s42",
  ]);
  const bApprox5 = solveSteinerApproxMst(benchIndex, "bench_r0_s0", [
    "bench_r8_s6",
    "bench_r13_s10",
    "bench_r24_s16",
    "bench_r18_s42",
    "bench_r24_s48",
  ]);
  const bApprox8 = solveSteinerApproxMst(benchIndex, "bench_r0_s0", [
    "bench_r8_s6",
    "bench_r13_s10",
    "bench_r24_s16",
    "bench_r18_s42",
    "bench_r24_s48",
    "bench_r13_s58",
    "bench_r23_s30",
    "bench_r18_s22",
  ]);

  for (const r of [bBfs, bDij, bApprox3, bApprox5, bApprox8]) {
    console.log(
      `[${r.algorithm}] targets=${r.targetNodeIds.length} reachable=${r.reachable} nodes=${r.selectedNodeIds.length} edgeWeight=${r.totalEdgeWeight.toFixed(2)} nodeCost=${r.totalNodeCost} time=${r.elapsedMs.toFixed(3)}ms`
    );
  }
}

void main();
