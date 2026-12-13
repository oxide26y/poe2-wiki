import fs from "node:fs/promises";
import path from "node:path";
import {
  buildGraphIndex,
  comparePassiveRoutes,
  createPassiveTreeExportBundle,
  generateSyntheticBenchmarkGraph,
  planPassiveRoute,
  searchPassiveNodes,
  validatePassiveTreeGraph,
  type PassiveTreeGraph,
} from "../src/domain/passive-tree";
import { parseAndImportPassiveTreeJson } from "../src/services/passive-tree-adapter";

function nowMs(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

async function main(): Promise<void> {
  // 1. Fixed reference graph
  const sampleRaw = await fs.readFile(
    path.join(process.cwd(), "data", "passive-tree", "sample-graph.json"),
    "utf8"
  );
  const sampleGraph = JSON.parse(sampleRaw) as PassiveTreeGraph;
  const sampleIndex = buildGraphIndex(sampleGraph);

  const samplePlan = planPassiveRoute(sampleIndex, {
    startNodeId: "n_start_a",
    targetNodeIds: ["n_notable_1", "n_keystone_center"],
    pointBudget: 5,
    benefitWeights: { sample_attr_a: 1.5 },
  });
  console.log(
    `[FIXED-REF] reachable=${samplePlan.reachable} points=${samplePlan.allocatedPoints} score=${samplePlan.totalBenefitScore.toFixed(1)} time=${samplePlan.elapsedMs.toFixed(3)}ms`
  );

  // 2. Disconnected & zero-weight cycle edge cases
  const edgeCaseGraph: PassiveTreeGraph = {
    metadata: {
      schemaVersion: "1.0.0",
      gameVersion: "SAMPLE-UNVERIFIED",
      dataRevision: 1,
      updatedAt: "2026-12-13",
      status: "sample",
      isSample: true,
      sources: [{ name: "A05 Edge Case Fixture" }],
    },
    classStarts: [{ classId: "cx", name: "Start", startNodeId: "s" }],
    nodes: [
      {
        id: "s",
        name: "Start",
        kind: "class_start",
        position: { x: 0, y: 0 },
        cost: 0,
        attributes: [],
        tags: [],
      },
      {
        id: "z1",
        name: "Zero1",
        kind: "small",
        position: { x: 10, y: 0 },
        cost: 0,
        attributes: [],
        tags: [],
      },
      {
        id: "z2",
        name: "Zero2",
        kind: "small",
        position: { x: 20, y: 0 },
        cost: 0,
        attributes: [],
        tags: [],
      },
      {
        id: "goal",
        name: "Goal",
        kind: "notable",
        position: { x: 30, y: 0 },
        cost: 1,
        attributes: [],
        tags: [],
      },
      {
        id: "iso",
        name: "Isolated",
        kind: "notable",
        position: { x: 99, y: 99 },
        cost: 1,
        attributes: [],
        tags: [],
      },
    ],
    edges: [
      { from: "s", to: "z1", bidirectional: true, weight: 0 },
      { from: "z1", to: "z2", bidirectional: true, weight: 0 },
      { from: "z2", to: "s", bidirectional: true, weight: 0 },
      { from: "z2", to: "goal", bidirectional: true, weight: 1 },
    ],
  };
  const edgeIndex = buildGraphIndex(edgeCaseGraph);
  const zeroCyclePlan = planPassiveRoute(edgeIndex, { startNodeId: "s", targetNodeIds: ["goal"] });
  const disconnectedPlan = planPassiveRoute(edgeIndex, {
    startNodeId: "s",
    targetNodeIds: ["goal", "iso"],
  });
  console.log(
    `[ZERO-CYCLE] reachable=${zeroCyclePlan.reachable} points=${zeroCyclePlan.allocatedPoints} baseWeight=${zeroCyclePlan.totalBaseEdgeWeight}`
  );
  console.log(
    `[DISCONNECTED] reachable=${disconnectedPlan.reachable} unreachableTargets=${disconnectedPlan.unreachableTargets.join(",")}`
  );

  // 3. Representative 1,600-node stress benchmark
  const benchGraph = generateSyntheticBenchmarkGraph({ rings: 25, sectors: 64 });
  const validation = validatePassiveTreeGraph(benchGraph);
  if (!validation.ok) {
    throw new Error("1,600-node synthetic benchmark graph failed validation.");
  }
  const benchIndex = buildGraphIndex(benchGraph);

  const targets3 = ["bench_r13_s10", "bench_r24_s16", "bench_r18_s42"];
  const targets5 = [
    "bench_r8_s6",
    "bench_r13_s10",
    "bench_r24_s16",
    "bench_r18_s42",
    "bench_r24_s48",
  ];
  const targets8 = [
    "bench_r8_s6",
    "bench_r13_s10",
    "bench_r24_s16",
    "bench_r18_s42",
    "bench_r24_s48",
    "bench_r13_s58",
    "bench_r23_s30",
    "bench_r18_s22",
  ];

  const base5 = planPassiveRoute(benchIndex, {
    startNodeId: "bench_r0_s0",
    targetNodeIds: targets5,
    pointBudget: 90,
  });
  const weighted3 = planPassiveRoute(benchIndex, {
    startNodeId: "bench_r0_s0",
    targetNodeIds: targets3,
    pointBudget: 80,
    benefitWeights: { bench_stat: 1.5 },
  });
  const weighted5 = planPassiveRoute(benchIndex, {
    startNodeId: "bench_r0_s0",
    targetNodeIds: targets5,
    pointBudget: 90,
    benefitWeights: { bench_stat: 1.5 },
  });
  const weighted8 = planPassiveRoute(benchIndex, {
    startNodeId: "bench_r0_s0",
    targetNodeIds: targets8,
    pointBudget: 100,
    benefitWeights: { bench_stat: 1.5 },
  });

  const tSearchStart = nowMs();
  const hits = searchPassiveNodes(benchGraph, "基石", 25);
  const searchMs = nowMs() - tSearchStart;

  const tCompareStart = nowMs();
  const cmp = comparePassiveRoutes("最小点数基线", base5, "收益加权", weighted5);
  const compareMs = nowMs() - tCompareStart;

  const tRoundTripStart = nowMs();
  const bundle = createPassiveTreeExportBundle({
    datasetMeta: {
      datasetId: "synthetic-1600",
      label: "合成压测图（1600 节点）",
      origin: "synthetic-benchmark",
      isSample: true,
      licenseVerified: false,
    },
    graph: benchGraph,
    planConfig: {
      startNodeId: "bench_r0_s0",
      targetNodeIds: targets5,
      pointBudget: 90,
      benefitWeights: { bench_stat: 1.5 },
      benefitStrength: 0.45,
    },
    planResult: weighted5,
  });
  const serialized = JSON.stringify(bundle);
  const reimported = parseAndImportPassiveTreeJson(serialized, "bench-1600-export.json");
  const roundTripMs = nowMs() - tRoundTripStart;

  if (!reimported.ok) {
    throw new Error("1,600-node export bundle round-trip re-import failed.");
  }

  console.log(
    `[SCALE-1600] 3-target: points=${weighted3.allocatedPoints} time=${weighted3.elapsedMs.toFixed(3)}ms`
  );
  console.log(
    `[SCALE-1600] 5-target: points=${weighted5.allocatedPoints} overBudget=${weighted5.overBudget} time=${weighted5.elapsedMs.toFixed(3)}ms`
  );
  console.log(
    `[SCALE-1600] 8-target: points=${weighted8.allocatedPoints} overBudget=${weighted8.overBudget} (overBy=${weighted8.overBudgetBy}) time=${weighted8.elapsedMs.toFixed(3)}ms`
  );
  console.log(`[SCALE-1600] search("基石"): hits=${hits.length} time=${searchMs.toFixed(3)}ms`);
  console.log(
    `[SCALE-1600] compare(5-target): shared=${cmp.sharedNodeIds.length} pointsDelta=${cmp.pointsDelta} time=${compareMs.toFixed(3)}ms`
  );
  console.log(
    `[SCALE-1600] export+reimport: bytes=${Buffer.byteLength(serialized, "utf8")} roundTripTime=${roundTripMs.toFixed(3)}ms`
  );

  // 4. Official PoE2 1.0.0 passive tree (4,481 nodes, 5,181 edges) benchmark
  const officialRaw = await fs.readFile(
    path.join(process.cwd(), "data", "passive-tree", "poe2-1.0.0.json"),
    "utf8"
  );
  const officialGraph = JSON.parse(officialRaw) as PassiveTreeGraph;
  const tOffIndexStart = nowMs();
  const officialIndex = buildGraphIndex(officialGraph);
  const offIndexMs = nowMs() - tOffIndexStart;

  const tOffSearchStart = nowMs();
  const offHitsCn = searchPassiveNodes(officialGraph, "狂热誓言", 20);
  const offHitsEn = searchPassiveNodes(officialGraph, "Zealot's Oath", 20);
  const offSearchMs = (nowMs() - tOffSearchStart) / 2;

  const offRouteTimes: number[] = [];
  let lastOffPlan = planPassiveRoute(officialIndex, {
    startNodeId: "47175",
    targetNodeIds: ["52", "4", "14540"],
    pointBudget: 120,
  });
  offRouteTimes.push(lastOffPlan.elapsedMs);
  for (let i = 0; i < 4; i++) {
    lastOffPlan = planPassiveRoute(officialIndex, {
      startNodeId: "47175",
      targetNodeIds: ["52", "4", "14540"],
      pointBudget: 120,
    });
    offRouteTimes.push(lastOffPlan.elapsedMs);
  }
  const avgOffRouteMs = offRouteTimes.reduce((acc, item) => acc + item, 0) / offRouteTimes.length;

  console.log(
    `[OFFICIAL-4481] index=${offIndexMs.toFixed(3)}ms nodes=${officialGraph.nodes.length} edges=${officialGraph.edges.length}`
  );
  console.log(
    `[OFFICIAL-4481] searchAvg=${offSearchMs.toFixed(3)}ms hitsCn=${offHitsCn.length} hitsEn=${offHitsEn.length}`
  );
  console.log(
    `[OFFICIAL-4481] 3-target-route(47175->52,4,14540): reachable=${lastOffPlan.reachable} points=${lastOffPlan.allocatedPoints} avgTime=${avgOffRouteMs.toFixed(3)}ms`
  );
}

void main();
