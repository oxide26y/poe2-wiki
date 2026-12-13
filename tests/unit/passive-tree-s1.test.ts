import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildGraphIndex,
  planPassiveRoute,
  searchPassiveNodes,
  type PassiveTreeGraph,
} from "@/domain/passive-tree";
import {
  createBuiltinSampleDataset,
  createSyntheticDataset,
  parseAndImportPassiveTreeJson,
} from "@/services/passive-tree-adapter";

function loadSampleGraph(): PassiveTreeGraph {
  const raw = fs.readFileSync(
    path.resolve(process.cwd(), "data/passive-tree/sample-graph.json"),
    "utf8"
  );
  return JSON.parse(raw) as PassiveTreeGraph;
}

describe("S1 domain planner (A02/A03/T03) and adapter/importer (D04/D05)", () => {
  it("A02: computes connected multi-target route, counts shared nodes once, and detects unreachable targets", () => {
    const graph = loadSampleGraph();
    const index = buildGraphIndex(graph);

    const route = planPassiveRoute(index, {
      startNodeId: "n_start_a",
      targetNodeIds: ["n_notable_1", "n_keystone_center"],
    });

    expect(route.reachable).toBe(true);
    expect(route.selectedNodeIds).toContain("n_start_a");
    expect(route.selectedNodeIds).toContain("n_small_1");
    expect(route.selectedNodeIds).toContain("n_notable_1");
    expect(route.selectedNodeIds).toContain("n_keystone_center");
    // n_start_a (cost 0) + n_small_1 (1) + n_notable_1 (1) + n_keystone_center (1) = 3 (n_small_1 shared once!)
    expect(route.allocatedPoints).toBe(3);

    const graphWithIsolated: PassiveTreeGraph = {
      ...graph,
      nodes: [
        ...graph.nodes,
        {
          id: "n_isolated",
          name: "孤立测试节点",
          kind: "notable",
          position: { x: 400, y: 400 },
          cost: 1,
          attributes: [],
          tags: ["sample"],
        },
      ],
    };
    const isoIndex = buildGraphIndex(graphWithIsolated);
    const unreachableRoute = planPassiveRoute(isoIndex, {
      startNodeId: "n_start_a",
      targetNodeIds: ["n_notable_1", "n_isolated"],
    });

    expect(unreachableRoute.reachable).toBe(false);
    expect(unreachableRoute.unreachableTargets).toEqual(["n_isolated"]);
  });

  it("A03: tracks point budget overflow, steers symmetric routes by benefit weights, and rejects negative inputs", () => {
    const diamondGraph: PassiveTreeGraph = {
      metadata: {
        schemaVersion: "1.0.0",
        gameVersion: "SAMPLE-UNVERIFIED",
        dataRevision: 1,
        updatedAt: "2026-12-13",
        status: "sample",
        isSample: true,
        sources: [{ name: "Diamond Steering Fixture" }],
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
          id: "branch_a",
          name: "Branch A",
          kind: "small",
          position: { x: 50, y: -50 },
          cost: 1,
          attributes: [{ key: "attr_a", label: "属性 A", value: 20 }],
          tags: [],
        },
        {
          id: "branch_b",
          name: "Branch B",
          kind: "small",
          position: { x: 50, y: 50 },
          cost: 1,
          attributes: [{ key: "attr_b", label: "属性 B", value: 20 }],
          tags: [],
        },
        {
          id: "goal",
          name: "Goal",
          kind: "notable",
          position: { x: 100, y: 0 },
          cost: 1,
          attributes: [{ key: "attr_goal", label: "目标属性", value: 10 }],
          tags: [],
        },
      ],
      edges: [
        { from: "start", to: "branch_a", bidirectional: true, weight: 1 },
        { from: "branch_a", to: "goal", bidirectional: true, weight: 1 },
        { from: "start", to: "branch_b", bidirectional: true, weight: 1 },
        { from: "branch_b", to: "goal", bidirectional: true, weight: 1 },
      ],
    };

    const index = buildGraphIndex(diamondGraph);

    // Setting positive benefit weight on attr_b steers route through branch_b
    const preferB = planPassiveRoute(index, {
      startNodeId: "start",
      targetNodeIds: ["goal"],
      pointBudget: 1,
      benefitWeights: { attr_b: 2 },
    });

    expect(preferB.reachable).toBe(true);
    expect(preferB.selectedNodeIds).toContain("branch_b");
    expect(preferB.selectedNodeIds).not.toContain("branch_a");
    expect(preferB.allocatedPoints).toBe(2); // branch_b (1) + goal (1)
    expect(preferB.overBudget).toBe(true);
    expect(preferB.overBudgetBy).toBe(1);
    expect(preferB.totalBenefitScore).toBe(40);

    // Budget sufficient -> overBudget false
    const withinBudget = planPassiveRoute(index, {
      startNodeId: "start",
      targetNodeIds: ["goal"],
      pointBudget: 3,
      benefitWeights: { attr_a: 1.5 },
    });
    expect(withinBudget.selectedNodeIds).toContain("branch_a");
    expect(withinBudget.overBudget).toBe(false);
    expect(withinBudget.overBudgetBy).toBe(0);

    // Negative budget / negative weight rejected
    expect(() =>
      planPassiveRoute(index, { startNodeId: "start", targetNodeIds: ["goal"], pointBudget: -1 })
    ).toThrow();
    expect(() =>
      planPassiveRoute(index, {
        startNodeId: "start",
        targetNodeIds: ["goal"],
        benefitWeights: { attr_a: -0.5 },
      })
    ).toThrow();
  });

  it("T03: searches passive nodes by id, Chinese name, attribute label/key, and returns empty for misses", () => {
    const graph = loadSampleGraph();

    const byName = searchPassiveNodes(graph, "基石");
    expect(byName.map((n) => n.id)).toContain("n_keystone_center");

    const byId = searchPassiveNodes(graph, "n_notable_2");
    expect(byId[0]?.id).toBe("n_notable_2");

    const byAttr = searchPassiveNodes(graph, "sample_attr_c");
    expect(byAttr.map((n) => n.id)).toContain("n_notable_2");

    expect(searchPassiveNodes(graph, "   ")).toEqual([]);
    expect(searchPassiveNodes(graph, "不存在的词条xyz")).toEqual([]);
  });

  it("D04/D05: adapts built-in/synthetic datasets and validates/rejects JSON imports cleanly", () => {
    const sample = loadSampleGraph();
    const builtin = createBuiltinSampleDataset(sample);
    expect(builtin.isSample).toBe(true);
    expect(builtin.licenseVerified).toBe(false);

    const synthetic = createSyntheticDataset(500);
    expect(synthetic.graph.nodes).toHaveLength(500);
    expect(synthetic.isSample).toBe(true);

    // Valid JSON import
    const okImport = parseAndImportPassiveTreeJson(JSON.stringify(sample), "custom.json");
    expect(okImport.ok).toBe(true);
    if (okImport.ok) {
      expect(okImport.dataset.origin).toBe("user-import");
      expect(okImport.dataset.isSample).toBe(true);
    }

    // Invalid JSON syntax
    const badSyntax = parseAndImportPassiveTreeJson("{ invalid json", "broken.json");
    expect(badSyntax.ok).toBe(false);
    if (!badSyntax.ok) {
      expect(badSyntax.errors[0]?.code).toBe("INVALID_JSON");
    }

    // Duplicate ID + dangling edge
    const badGraph = {
      ...sample,
      nodes: [...sample.nodes, { ...sample.nodes[2], name: "Duplicate" }],
      edges: [
        ...sample.edges,
        { from: "n_small_1", to: "missing_xyz", bidirectional: true, weight: 1 },
      ],
    };
    const badGraphRes = parseAndImportPassiveTreeJson(JSON.stringify(badGraph), "dup.json");
    expect(badGraphRes.ok).toBe(false);
    if (!badGraphRes.ok) {
      const codes = badGraphRes.errors.map((e) => e.code);
      expect(codes).toContain("DUPLICATE_NODE_ID");
      expect(codes).toContain("DANGLING_EDGE");
    }

    // Negative edge weight
    const negWeight = {
      ...sample,
      edges: [{ ...sample.edges[0], weight: -5 }, ...sample.edges.slice(1)],
    };
    const negWeightRes = parseAndImportPassiveTreeJson(JSON.stringify(negWeight), "neg.json");
    expect(negWeightRes.ok).toBe(false);
    if (!negWeightRes.ok) {
      expect(negWeightRes.errors.some((e) => e.code === "SCHEMA_VALIDATION_ERROR")).toBe(true);
    }

    // Incompatible major schemaVersion
    const badVer = {
      ...sample,
      metadata: { ...sample.metadata, schemaVersion: "2.0.0" },
    };
    const badVerRes = parseAndImportPassiveTreeJson(JSON.stringify(badVer), "v2.json");
    expect(badVerRes.ok).toBe(false);
    if (!badVerRes.ok) {
      expect(badVerRes.errors.some((e) => e.code === "INCOMPATIBLE_SCHEMA_VERSION")).toBe(true);
    }
  });
});
