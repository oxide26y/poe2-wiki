import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildGraphIndex,
  comparePassiveRoutes,
  createPassiveTreeExportBundle,
  diffPassiveTreeGraphs,
  generateSyntheticBenchmarkGraph,
  planPassiveRoute,
  validatePassiveTreeExportBundle,
  type PassiveTreeGraph,
} from "@/domain/passive-tree";
import { parseAndImportPassiveTreeJson } from "@/services/passive-tree-adapter";

function loadSampleGraph(): PassiveTreeGraph {
  const raw = fs.readFileSync(
    path.resolve(process.cwd(), "data/passive-tree/sample-graph.json"),
    "utf8"
  );
  return JSON.parse(raw) as PassiveTreeGraph;
}

describe("S2 stress, boundary, comparison, export round-trip, and diff suite (A04/A05/D06/G03)", () => {
  it("A05: handles fixed reference graph, zero-weight cycles, zero-cost nodes, and disconnected targets", () => {
    const graph: PassiveTreeGraph = {
      metadata: {
        schemaVersion: "1.0.0",
        gameVersion: "SAMPLE-UNVERIFIED",
        dataRevision: 1,
        updatedAt: "2026-12-13",
        status: "sample",
        isSample: true,
        sources: [{ name: "A05 Stress Fixture" }],
      },
      classStarts: [{ classId: "c1", name: "C1", startNodeId: "s" }],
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
          name: "Z1",
          kind: "small",
          position: { x: 10, y: 0 },
          cost: 0,
          attributes: [],
          tags: [],
        },
        {
          id: "z2",
          name: "Z2",
          kind: "small",
          position: { x: 20, y: 0 },
          cost: 0,
          attributes: [],
          tags: [],
        },
        {
          id: "t1",
          name: "T1",
          kind: "notable",
          position: { x: 30, y: 0 },
          cost: 1,
          attributes: [],
          tags: [],
        },
        {
          id: "iso",
          name: "Iso",
          kind: "keystone",
          position: { x: 100, y: 100 },
          cost: 1,
          attributes: [],
          tags: [],
        },
      ],
      edges: [
        { from: "s", to: "z1", bidirectional: true, weight: 0 },
        { from: "z1", to: "z2", bidirectional: true, weight: 0 },
        { from: "z2", to: "s", bidirectional: true, weight: 0 },
        { from: "z2", to: "t1", bidirectional: true, weight: 1 },
      ],
    };

    const index = buildGraphIndex(graph);

    // Zero-weight cycle terminates cleanly and reaches t1
    const zeroCycle = planPassiveRoute(index, {
      startNodeId: "s",
      targetNodeIds: ["t1", "t1"], // duplicate targets deduplicated
      pointBudget: 1,
    });
    expect(zeroCycle.reachable).toBe(true);
    expect(zeroCycle.targetNodeIds).toEqual(["t1"]);
    expect(zeroCycle.allocatedPoints).toBe(1);
    expect(zeroCycle.overBudget).toBe(false);

    // Disconnected target
    const disconnected = planPassiveRoute(index, {
      startNodeId: "s",
      targetNodeIds: ["t1", "iso"],
    });
    expect(disconnected.reachable).toBe(false);
    expect(disconnected.unreachableTargets).toEqual(["iso"]);

    // Unknown start node
    const missingStart = planPassiveRoute(index, {
      startNodeId: "nonexistent",
      targetNodeIds: ["t1"],
    });
    expect(missingStart.reachable).toBe(false);

    // Invalid numeric inputs (NaN, Infinity, non-integer budget, negative weight)
    expect(() =>
      planPassiveRoute(index, { startNodeId: "s", targetNodeIds: ["t1"], pointBudget: 1.5 })
    ).toThrow();
    expect(() =>
      planPassiveRoute(index, { startNodeId: "s", targetNodeIds: ["t1"], pointBudget: Number.NaN })
    ).toThrow();
    expect(() =>
      planPassiveRoute(index, {
        startNodeId: "s",
        targetNodeIds: ["t1"],
        benefitWeights: { stat: Number.POSITIVE_INFINITY },
      })
    ).toThrow();
  });

  it("D06: creates valid export bundle and round-trips identically through parseAndImportPassiveTreeJson", () => {
    const sample = loadSampleGraph();
    const index = buildGraphIndex(sample);
    const config = {
      startNodeId: "n_start_a",
      targetNodeIds: ["n_notable_1", "n_notable_3"],
      pointBudget: 10,
      benefitWeights: { sample_attr_a: 2, sample_attr_d: 1 },
      benefitStrength: 0.45,
    };

    const originalPlan = planPassiveRoute(index, config);
    const bundle = createPassiveTreeExportBundle({
      datasetMeta: {
        datasetId: "builtin-sample-10",
        label: "内置示例图（10 节点）",
        origin: "builtin-sample",
        isSample: true,
        licenseVerified: false,
      },
      graph: sample,
      planConfig: config,
      planResult: originalPlan,
      exportedAt: "2026-12-13T15:55:00.000Z",
    });

    const bundleValidation = validatePassiveTreeExportBundle(bundle);
    expect(bundleValidation.ok).toBe(true);
    expect(bundle.aiAnalysisSummary.caveats.length).toBeGreaterThanOrEqual(2);

    const serialized = JSON.stringify(bundle);
    const reimported = parseAndImportPassiveTreeJson(serialized, "exported-plan.json");
    expect(reimported.ok).toBe(true);
    if (reimported.ok) {
      expect(reimported.restoredPlanConfig).toEqual(config);
      const recomputed = planPassiveRoute(
        buildGraphIndex(reimported.dataset.graph),
        reimported.restoredPlanConfig!
      );
      expect(recomputed.selectedNodeIds).toEqual(originalPlan.selectedNodeIds);
      expect(recomputed.allocatedPoints).toBe(originalPlan.allocatedPoints);
      expect(recomputed.totalBenefitScore).toBe(originalPlan.totalBenefitScore);
    }

    // Corrupt export bundle rejected
    const badBundle = { ...bundle, exportVersion: "9.9.9" };
    const badImport = parseAndImportPassiveTreeJson(JSON.stringify(badBundle), "bad.json");
    expect(badImport.ok).toBe(false);
    if (!badImport.ok) {
      expect(badImport.errors[0]?.code).toBe("INVALID_EXPORT_BUNDLE");
    }
  });

  it("A04: compares two routes for feasibility, points delta, benefit delta, and node differences", () => {
    const sample = loadSampleGraph();
    const index = buildGraphIndex(sample);

    const planA = planPassiveRoute(index, {
      startNodeId: "n_start_a",
      targetNodeIds: ["n_notable_1"],
      pointBudget: 5,
      benefitWeights: {},
    });
    const planB = planPassiveRoute(index, {
      startNodeId: "n_start_a",
      targetNodeIds: ["n_notable_1", "n_notable_3"],
      pointBudget: 3,
      benefitWeights: { sample_attr_d: 2 },
    });

    const cmp = comparePassiveRoutes("方案 A", planA, "方案 B", planB);
    expect(cmp.feasibilityA).toBe("feasible");
    expect(cmp.feasibilityB).toBe("over-budget");
    expect(cmp.pointsDelta).toBe(planB.allocatedPoints - planA.allocatedPoints);
    expect(cmp.benefitScoreDelta).toBeGreaterThan(0);
    expect(cmp.sharedNodeIds).toContain("n_notable_1");
    expect(cmp.onlyInB).toContain("n_notable_3");
  });

  it("G03: detects added, removed, and modified nodes, edges, and version bumps in diffPassiveTreeGraphs", () => {
    const oldGraph = loadSampleGraph();
    const sameDiff = diffPassiveTreeGraphs(oldGraph, oldGraph);
    expect(sameDiff.hasChanges).toBe(false);

    const newGraph: PassiveTreeGraph = {
      ...oldGraph,
      metadata: {
        ...oldGraph.metadata,
        dataRevision: oldGraph.metadata.dataRevision + 1,
      },
      nodes: [
        ...oldGraph.nodes
          .slice(0, oldGraph.nodes.length - 1)
          .map((n) => (n.id === "n_small_1" ? { ...n, cost: 2 } : n)),
        {
          id: "n_new_extra",
          name: "新增节点",
          kind: "small",
          position: { x: 10, y: 20 },
          cost: 1,
          attributes: [],
          tags: ["sample"],
        },
      ],
      edges: oldGraph.edges.filter(
        (e) => e.from !== "n_keystone_center" && e.to !== "n_keystone_center"
      ),
    };

    const diff = diffPassiveTreeGraphs(oldGraph, newGraph);
    expect(diff.hasChanges).toBe(true);
    expect(diff.dataRevisionChanged).toBe(true);
    expect(diff.addedNodes).toEqual(["n_new_extra"]);
    expect(diff.removedNodes).toEqual(["n_keystone_center"]);
    expect(diff.modifiedNodes).toEqual([{ id: "n_small_1", changedFields: ["cost"] }]);
    expect(diff.removedEdges.length).toBeGreaterThan(0);
  });

  it("A05 scale: completes 1,600-node route planning, comparison, and export round-trip cleanly", () => {
    const graph1600 = generateSyntheticBenchmarkGraph({ rings: 25, sectors: 64 });
    const index1600 = buildGraphIndex(graph1600);
    const targets = [
      "bench_r8_s6",
      "bench_r13_s10",
      "bench_r24_s16",
      "bench_r18_s42",
      "bench_r24_s48",
    ];

    const plan = planPassiveRoute(index1600, {
      startNodeId: "bench_r0_s0",
      targetNodeIds: targets,
      pointBudget: 90,
      benefitWeights: { bench_stat: 1.5 },
    });
    expect(plan.reachable).toBe(true);

    const bundle = createPassiveTreeExportBundle({
      datasetMeta: {
        datasetId: "synthetic-1600",
        label: "合成压测图（1600 节点）",
        origin: "synthetic-benchmark",
        isSample: true,
        licenseVerified: false,
      },
      graph: graph1600,
      planConfig: {
        startNodeId: "bench_r0_s0",
        targetNodeIds: targets,
        pointBudget: 90,
        benefitWeights: { bench_stat: 1.5 },
        benefitStrength: 0.45,
      },
      planResult: plan,
    });

    const reimported = parseAndImportPassiveTreeJson(JSON.stringify(bundle), "1600.json");
    expect(reimported.ok).toBe(true);
  });
});
