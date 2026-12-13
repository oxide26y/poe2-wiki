import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { validateDataManifest } from "@/domain/manifest/schema";
import {
  PASSIVE_TREE_SCHEMA_VERSION,
  validatePassiveTreeGraph,
  type PassiveTreeGraph,
} from "@/domain/passive-tree";

function createValidSampleGraph(): PassiveTreeGraph {
  return {
    metadata: {
      schemaVersion: PASSIVE_TREE_SCHEMA_VERSION,
      gameVersion: "SAMPLE-UNVERIFIED",
      dataRevision: 1,
      updatedAt: "2026-12-13",
      status: "sample",
      isSample: true,
      sources: [
        {
          name: "Unit Test Fixture",
          note: "Synthetic graph for schema tests.",
        },
      ],
    },
    classStarts: [
      {
        classId: "class_a",
        name: "Sample Class A",
        startNodeId: "node_start",
      },
    ],
    nodes: [
      {
        id: "node_start",
        name: "Start",
        kind: "class_start",
        position: { x: 0, y: 0 },
        cost: 0,
        attributes: [],
        tags: ["sample"],
        classId: "class_a",
      },
      {
        id: "node_1",
        name: "Small Node 1",
        kind: "small",
        position: { x: 100, y: 0 },
        cost: 1,
        attributes: [{ key: "sample_stat", label: "Sample Stat", value: 10, unit: "%" }],
        tags: ["sample"],
      },
      {
        id: "node_2",
        name: "Notable Node 2",
        kind: "notable",
        position: { x: 200, y: 0 },
        cost: 1,
        attributes: [],
        tags: ["sample"],
      },
    ],
    edges: [
      { from: "node_start", to: "node_1", bidirectional: true, weight: 1 },
      { from: "node_1", to: "node_2", bidirectional: true, weight: 1 },
    ],
  };
}

describe("D03 data manifest & passive tree graph schemas", () => {
  it("validates real repository data/manifest.json", () => {
    const raw = fs.readFileSync(path.resolve(process.cwd(), "data/manifest.json"), "utf8");
    const result = validateDataManifest(JSON.parse(raw));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.isSample).toBe(false);
      expect(result.data.status).toBe("verified");
      expect(result.data.gameVersion).toBe("1.0.0");
      expect(result.data.sources.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("validates real repository data/passive-tree/sample-graph.json", () => {
    const raw = fs.readFileSync(
      path.resolve(process.cwd(), "data/passive-tree/sample-graph.json"),
      "utf8"
    );
    const result = validatePassiveTreeGraph(JSON.parse(raw));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.nodes.length).toBeGreaterThanOrEqual(10);
      expect(result.data.classStarts.length).toBeGreaterThanOrEqual(2);
      expect(result.data.metadata.isSample).toBe(true);
    }
  });

  it("rejects duplicate node IDs with DUPLICATE_NODE_ID", () => {
    const graph = createValidSampleGraph();
    graph.nodes.push({
      ...graph.nodes[1],
      name: "Duplicate Node",
    });

    const result = validatePassiveTreeGraph(graph);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === "DUPLICATE_NODE_ID")).toBe(true);
    }
  });

  it("rejects duplicate class IDs with DUPLICATE_CLASS_ID", () => {
    const graph = createValidSampleGraph();
    graph.classStarts.push({
      classId: "class_a",
      name: "Duplicate Class",
      startNodeId: "node_start",
    });

    const result = validatePassiveTreeGraph(graph);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === "DUPLICATE_CLASS_ID")).toBe(true);
    }
  });

  it("rejects dangling edges with DANGLING_EDGE", () => {
    const graph = createValidSampleGraph();
    graph.edges.push({ from: "node_1", to: "missing_node", bidirectional: true, weight: 1 });

    const result = validatePassiveTreeGraph(graph);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === "DANGLING_EDGE")).toBe(true);
    }
  });

  it("rejects self-loop edges with SELF_LOOP_EDGE", () => {
    const graph = createValidSampleGraph();
    graph.edges.push({ from: "node_1", to: "node_1", bidirectional: true, weight: 1 });

    const result = validatePassiveTreeGraph(graph);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === "SELF_LOOP_EDGE")).toBe(true);
    }
  });

  it("rejects duplicate bidirectional and directed edges with DUPLICATE_EDGE", () => {
    const graphBidirectional = createValidSampleGraph();
    graphBidirectional.edges.push({
      from: "node_1",
      to: "node_start",
      bidirectional: true,
      weight: 1,
    });

    const res1 = validatePassiveTreeGraph(graphBidirectional);
    expect(res1.ok).toBe(false);
    if (!res1.ok) {
      expect(res1.errors.some((e) => e.code === "DUPLICATE_EDGE")).toBe(true);
    }

    const graphDirected = createValidSampleGraph();
    graphDirected.edges = [
      { from: "node_start", to: "node_1", bidirectional: false, weight: 1 },
      { from: "node_start", to: "node_1", bidirectional: false, weight: 2 },
    ];
    const res2 = validatePassiveTreeGraph(graphDirected);
    expect(res2.ok).toBe(false);
    if (!res2.ok) {
      expect(res2.errors.some((e) => e.code === "DUPLICATE_EDGE")).toBe(true);
    }
  });

  it("rejects negative edge weights, negative node costs, and non-finite coordinates", () => {
    const negWeightGraph = createValidSampleGraph();
    negWeightGraph.edges[0].weight = -1;
    expect(validatePassiveTreeGraph(negWeightGraph).ok).toBe(false);

    const negCostGraph = createValidSampleGraph();
    negCostGraph.nodes[1].cost = -2;
    expect(validatePassiveTreeGraph(negCostGraph).ok).toBe(false);

    const nanCoordGraph = createValidSampleGraph();
    nanCoordGraph.nodes[1].position.x = Number.NaN;
    expect(validatePassiveTreeGraph(nanCoordGraph).ok).toBe(false);

    const infCoordGraph = createValidSampleGraph();
    infCoordGraph.nodes[1].position.y = Number.POSITIVE_INFINITY;
    expect(validatePassiveTreeGraph(infCoordGraph).ok).toBe(false);
  });

  it("rejects invalid classStarts.startNodeId with INVALID_CLASS_START", () => {
    const graph = createValidSampleGraph();
    graph.classStarts[0].startNodeId = "non_existent_start";

    const result = validatePassiveTreeGraph(graph);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === "INVALID_CLASS_START")).toBe(true);
    }
  });

  it("rejects incompatible schemaVersion major version with INCOMPATIBLE_SCHEMA_VERSION", () => {
    const graph = createValidSampleGraph();
    graph.metadata.schemaVersion = "2.0.0";

    const result = validatePassiveTreeGraph(graph);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === "INCOMPATIBLE_SCHEMA_VERSION")).toBe(true);
    }
  });

  it("rejects status='verified' when sources, lastVerifiedAt, gameVersion, or isSample violate policy", () => {
    const noSources = createValidSampleGraph();
    noSources.metadata = {
      schemaVersion: "1.0.0",
      gameVersion: "0.2.0",
      dataRevision: 2,
      updatedAt: "2026-12-13",
      lastVerifiedAt: "2026-12-13",
      status: "verified",
      isSample: false,
      sources: [],
    };
    const r1 = validatePassiveTreeGraph(noSources);
    expect(r1.ok).toBe(false);
    if (!r1.ok) {
      expect(r1.errors.some((e) => e.code === "UNVERIFIED_METADATA_INCOMPLETE")).toBe(true);
    }

    const noVerifiedAt = createValidSampleGraph();
    noVerifiedAt.metadata = {
      schemaVersion: "1.0.0",
      gameVersion: "0.2.0",
      dataRevision: 2,
      updatedAt: "2026-12-13",
      status: "verified",
      isSample: false,
      sources: [{ name: "Official Source", url: "https://example.com" }],
    };
    const r2 = validatePassiveTreeGraph(noVerifiedAt);
    expect(r2.ok).toBe(false);
    if (!r2.ok) {
      expect(r2.errors.some((e) => e.code === "UNVERIFIED_METADATA_INCOMPLETE")).toBe(true);
    }

    const emptyGameVersion = createValidSampleGraph();
    emptyGameVersion.metadata = {
      schemaVersion: "1.0.0",
      gameVersion: "",
      dataRevision: 2,
      updatedAt: "2026-12-13",
      lastVerifiedAt: "2026-12-13",
      status: "verified",
      isSample: false,
      sources: [{ name: "Official Source" }],
    };
    const r3 = validatePassiveTreeGraph(emptyGameVersion);
    expect(r3.ok).toBe(false);
    if (!r3.ok) {
      expect(r3.errors.some((e) => e.code === "UNVERIFIED_METADATA_INCOMPLETE")).toBe(true);
    }

    const verifiedButSample = createValidSampleGraph();
    verifiedButSample.metadata = {
      schemaVersion: "1.0.0",
      gameVersion: "0.2.0",
      dataRevision: 2,
      updatedAt: "2026-12-13",
      lastVerifiedAt: "2026-12-13",
      status: "verified",
      isSample: true,
      sources: [{ name: "Official Source" }],
    };
    const r4 = validatePassiveTreeGraph(verifiedButSample);
    expect(r4.ok).toBe(false);
    if (!r4.ok) {
      expect(r4.errors.some((e) => e.code === "UNVERIFIED_METADATA_INCOMPLETE")).toBe(true);
    }
  });

  it("rejects status='sample' when isSample is false with SAMPLE_FLAG_MISMATCH", () => {
    const graph = createValidSampleGraph();
    graph.metadata.isSample = false;

    const result = validatePassiveTreeGraph(graph);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === "SAMPLE_FLAG_MISMATCH")).toBe(true);
    }
  });
});
