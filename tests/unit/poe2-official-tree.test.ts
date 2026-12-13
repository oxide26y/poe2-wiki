import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildGraphIndex,
  convertOfficialPoe2SkillTree,
  extractPoe2Attributes,
  formatPoe2Markup,
  planPassiveRoute,
  searchPassiveNodes,
  validatePassiveTreeGraph,
  type Poe2SkillTreeExportRaw,
} from "@/domain/passive-tree";

describe("PoE2 official 1.0.0 passive tree integration", () => {
  it("strips PoE2 bracket markup into clean human-readable labels", () => {
    expect(formatPoe2Markup("15% increased chance to [Shock]")).toBe(
      "15% increased chance to Shock"
    );
    expect(formatPoe2Markup("[EnergyShield|Energy Shield] does not Recharge")).toBe(
      "Energy Shield does not Recharge"
    );
    expect(formatPoe2Markup("[Jewel] Socket")).toBe("Jewel Socket");
  });

  it("extracts numeric attributes cleanly from PoE2 stats lines", () => {
    const attrs = extractPoe2Attributes([
      "12% increased [Physical] Damage\n+5 to any [Attributes|Attribute]",
      "Cannot be [Stun|Stunned]",
    ]);
    expect(attrs).toEqual([
      {
        key: "pct_increased_physical_damage",
        label: "#% increased Physical Damage",
        value: 12,
        unit: "%",
      },
      {
        key: "to_any_attribute",
        label: "# to any Attribute",
        value: 5,
      },
    ]);
  });

  it("converts a minimal PoE2 skilltree export payload cleanly while filtering ascendancy and mastery nodes", () => {
    const raw: Poe2SkillTreeExportRaw = {
      classes: [{ name: "Warrior" }],
      nodes: {
        "100": {
          name: "WARRIOR",
          classStartIndex: [0],
          x: -1000,
          y: 500,
          out: ["101"],
          in: [],
        },
        "101": {
          id: "phys_small",
          name: "Physical Damage",
          stats: ["10% increased [Physical] Damage"],
          x: -800,
          y: 500,
          out: [],
          in: ["100"],
        },
        "200": {
          name: "Ascendancy Node",
          ascendancyId: "Titan",
          x: 0,
          y: 0,
          out: [],
          in: [],
        },
        "201": {
          name: "Mastery Node",
          isMastery: true,
          x: 100,
          y: 100,
          out: [],
          in: [],
        },
      },
    };

    const graph = convertOfficialPoe2SkillTree(raw, {
      gameVersion: "1.0.0",
      accessedAt: "2026-12-14",
      upstreamCommit: "73854d1",
    });

    expect(graph.metadata.status).toBe("verified");
    expect(graph.metadata.isSample).toBe(false);
    expect(graph.nodes).toHaveLength(2);
    expect(graph.edges).toHaveLength(1);
    expect(graph.classStarts[0]?.classId).toBe("warrior");
    expect(graph.nodes[0]?.position).toEqual({ x: -100, y: 50 });
  });

  it("validates generated data/passive-tree/poe2-1.0.0.json and solves multi-target routes quickly", () => {
    const filePath = path.resolve(process.cwd(), "data/passive-tree/poe2-1.0.0.json");
    const parsed: unknown = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const validation = validatePassiveTreeGraph(parsed);

    expect(validation.ok).toBe(true);
    if (!validation.ok) return;

    const graph = validation.data;
    expect(graph.metadata.status).toBe("verified");
    expect(graph.metadata.isSample).toBe(false);
    expect(graph.metadata.gameVersion).toBe("1.0.0");
    expect(graph.nodes).toHaveLength(4481);
    expect(graph.edges).toHaveLength(5181);
    expect(graph.classStarts).toHaveLength(12);

    const zealotMatches = searchPassiveNodes(graph, "Zealot's Oath", 5);
    expect(zealotMatches.length).toBeGreaterThanOrEqual(1);
    const zealot = zealotMatches.find((n) => n.name === "Zealot's Oath");
    expect(zealot).toBeDefined();

    const shockMatches = searchPassiveNodes(graph, "Shock Chance", 5);
    expect(shockMatches.length).toBeGreaterThanOrEqual(1);

    const warriorStart = graph.classStarts.find((cs) => cs.classId === "warrior");
    expect(warriorStart?.startNodeId).toBe("47175");

    const index = buildGraphIndex(graph);
    const t0 = performance.now();
    const plan = planPassiveRoute(index, {
      startNodeId: warriorStart!.startNodeId,
      targetNodeIds: [zealot!.id, shockMatches[0]!.id],
      pointBudget: 40,
    });
    const elapsed = performance.now() - t0;

    expect(plan.reachable).toBe(true);
    expect(plan.allocatedPoints).toBeGreaterThan(0);
    expect(elapsed).toBeLessThan(1000);
  });
});
