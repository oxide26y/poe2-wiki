import type {
  ClassStart,
  PassiveEdge,
  PassiveNode,
  PassiveNodeKind,
  PassiveTreeGraph,
} from "./schema";
import { PASSIVE_TREE_SCHEMA_VERSION } from "./schema";

export interface AdjacencyEdge {
  to: string;
  weight: number;
}

export interface PassiveGraphIndex {
  graph: PassiveTreeGraph;
  nodesById: Map<string, PassiveNode>;
  adjacency: Map<string, AdjacencyEdge[]>;
}

/** Build an adjacency-list index from a validated PassiveTreeGraph. */
export function buildGraphIndex(graph: PassiveTreeGraph): PassiveGraphIndex {
  const nodesById = new Map<string, PassiveNode>();
  const adjacency = new Map<string, AdjacencyEdge[]>();

  for (const node of graph.nodes) {
    nodesById.set(node.id, node);
    adjacency.set(node.id, []);
  }

  for (const edge of graph.edges) {
    const fromList = adjacency.get(edge.from);
    if (fromList) {
      fromList.push({ to: edge.to, weight: edge.weight });
    }
    if (edge.bidirectional) {
      const toList = adjacency.get(edge.to);
      if (toList) {
        toList.push({ to: edge.from, weight: edge.weight });
      }
    }
  }

  return { graph, nodesById, adjacency };
}

export interface SyntheticBenchmarkOptions {
  rings?: number;
  sectors?: number;
  seed?: number;
}

function createSeededRng(initialSeed: number): () => number {
  let state = initialSeed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * Generate a deterministic synthetic passive tree graph for A01/T01 scale benchmarks.
 * Marked explicitly with status="sample" and isSample=true (NOT real PoE2 data).
 */
export function generateSyntheticBenchmarkGraph(
  options: SyntheticBenchmarkOptions = {}
): PassiveTreeGraph {
  const rings = Math.max(2, Math.floor(options.rings ?? 25));
  const sectors = Math.max(4, Math.floor(options.sectors ?? 64));
  const seed = options.seed ?? 20261213;
  const rand = createSeededRng(seed);

  const sectorB = Math.floor(sectors / 2);
  const startNodeA = "bench_r0_s0";
  const startNodeB = `bench_r0_s${sectorB}`;

  const classStarts: ClassStart[] = [
    {
      classId: "bench_class_a",
      name: "合成基准起点 A",
      startNodeId: startNodeA,
    },
    {
      classId: "bench_class_b",
      name: "合成基准起点 B",
      startNodeId: startNodeB,
    },
  ];

  const nodes: PassiveNode[] = [];
  const edges: PassiveEdge[] = [];
  const edgeKeys = new Set<string>();

  const addEdge = (a: string, b: string, weight: number): void => {
    if (a === b) return;
    const key = a < b ? `${a}<->${b}` : `${b}<->${a}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push({ from: a, to: b, bidirectional: true, weight });
  };

  const nodeIdAt = (r: number, s: number): string => `bench_r${r}_s${s}`;

  for (let r = 0; r < rings; r++) {
    const radius = 140 + r * 52;
    for (let s = 0; s < sectors; s++) {
      const id = nodeIdAt(r, s);
      const angle = (s / sectors) * Math.PI * 2;
      const jitterR = (rand() - 0.5) * 14;
      const x = Math.round((radius + jitterR) * Math.cos(angle) * 100) / 100;
      const y = Math.round((radius + jitterR) * Math.sin(angle) * 100) / 100;

      const isStartA = r === 0 && s === 0;
      const isStartB = r === 0 && s === sectorB;

      let kind: PassiveNodeKind = "small";
      if (isStartA || isStartB) {
        kind = "class_start";
      } else if (r === rings - 1 && s % 16 === 0) {
        kind = "keystone";
      } else if (r % 5 === 3 && s % 4 === 2) {
        kind = "notable";
      }

      nodes.push({
        id,
        name:
          kind === "class_start"
            ? `合成起点 (${r},${s})`
            : kind === "keystone"
              ? `合成基石 (${r},${s})`
              : kind === "notable"
                ? `合成核心 (${r},${s})`
                : `合成节点 (${r},${s})`,
        kind,
        position: { x, y },
        cost: kind === "class_start" ? 0 : 1,
        attributes:
          kind === "class_start"
            ? []
            : [
                {
                  key: "bench_stat",
                  label: "合成测试数值",
                  value: kind === "keystone" ? 40 : kind === "notable" ? 20 : 8,
                },
              ],
        tags: ["sample", "benchmark", kind],
        classId: isStartA ? "bench_class_a" : isStartB ? "bench_class_b" : undefined,
      });
    }
  }

  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < sectors; s++) {
      const curr = nodeIdAt(r, s);
      const nextSector = (s + 1) % sectors;

      // Concentric ring links (sparse on outer rings, full on inner/milestone rings)
      if (r % 2 === 0 || s % 2 === 0) {
        const ringWeight = rand() < 0.15 ? 2 : 1;
        addEdge(curr, nodeIdAt(r, nextSector), ringWeight);
      }

      // Radial spokes outward
      if (r + 1 < rings && (s % 2 === 0 || r % 3 === 0)) {
        const spokeWeight = rand() < 0.2 ? 2 : 1;
        addEdge(curr, nodeIdAt(r + 1, s), spokeWeight);
      }

      // Deterministic diagonal cross-chords for Steiner branching
      if (r + 1 < rings && s % 4 === 1 && rand() < 0.65) {
        addEdge(curr, nodeIdAt(r + 1, nextSector), 2);
      }
    }
  }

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
          name: "Synthetic A01/T01 Scale Benchmark Generator",
          note: "程序化生成的合成压测图，仅用于算法与渲染基准验证，非真实 POE2 天赋树。",
        },
      ],
      disclaimer: "合成压测数据（非真实游戏数据）：用于 A01 与 T01 性能及边界验证。",
    },
    classStarts,
    nodes,
    edges,
  };
}
