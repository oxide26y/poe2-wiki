import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildGraphIndex,
  decodeShareQueryParams,
  encodeShareQueryParams,
  planPassiveRoute,
  searchPassiveNodes,
  validateAscendancyCatalog,
  validatePassiveTreeGraph,
} from "@/domain/passive-tree";

describe("Direction 2 passive tree enhancements (bilingual search, share URL, ascendancies)", () => {
  it("supports Chinese & abbreviation synonyms in planner searchPassiveNodes on the official PoE2 1.0.0 tree", () => {
    const raw = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), "data/passive-tree/poe2-1.0.0.json"), "utf8")
    );
    const validated = validatePassiveTreeGraph(raw);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;

    const zealotHits = searchPassiveNodes(validated.data, "狂热誓言", 10);
    expect(zealotHits.some((n) => n.id === "52" && n.name === "Zealot's Oath")).toBe(true);

    const esHits = searchPassiveNodes(validated.data, "ES", 10);
    expect(esHits.length).toBeGreaterThan(0);
    expect(
      esHits.some(
        (n) =>
          n.name.toLowerCase().includes("energy shield") ||
          (n.description ?? "").toLowerCase().includes("energy shield")
      )
    ).toBe(true);

    expect(searchPassiveNodes(validated.data, "不存在的词条xyz", 10)).toEqual([]);
  });

  it("encodes and decodes share URL query parameters with deduplication and bounds clamping", () => {
    const qs = encodeShareQueryParams({
      dataset: "official",
      asc: "Warrior1",
      start: "32534",
      targets: ["3762", "30115", "3762"],
      budget: 8,
      node: "30115",
    });

    expect(qs).toContain("asc=Warrior1");
    expect(qs).toContain("targets=3762%2C30115");
    expect(qs).toContain("budget=8");
    expect(qs).not.toContain("dataset=");

    const urlParams = new URLSearchParams(qs);
    const decoded = decodeShareQueryParams({
      asc: urlParams.get("asc") ?? undefined,
      start: urlParams.get("start") ?? undefined,
      targets: urlParams.get("targets") ?? undefined,
      budget: urlParams.get("budget") ?? undefined,
      node: urlParams.get("node") ?? undefined,
    });

    expect(decoded).toEqual({
      asc: "Warrior1",
      start: "32534",
      targets: ["3762", "30115"],
      budget: 8,
      node: "30115",
    });

    expect(decodeShareQueryParams({ budget: "999", targets: " a , , a , b " })).toEqual({
      targets: ["a", "b"],
    });
  });

  it("validates generated data/ascendancies/poe2-1.0.0.json and solves connected ascendancy routes", () => {
    const raw = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), "data/ascendancies/poe2-1.0.0.json"), "utf8")
    );
    const validated = validateAscendancyCatalog(raw);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;

    expect(validated.data.ascendancies).toHaveLength(26);

    for (const expectedId of ["Warrior1", "Witch1", "Sorceress1", "Monk2", "Druid1"]) {
      expect(validated.data.ascendancies.some((a) => a.ascendancyId === expectedId)).toBe(true);
    }

    const titan = validated.data.ascendancies.find((a) => a.ascendancyId === "Warrior1");
    expect(titan?.name).toBe("Titan");
    expect(titan?.graph.nodes).toHaveLength(17);

    const index = buildGraphIndex(titan!.graph);
    const plan = planPassiveRoute(index, {
      startNodeId: titan!.startNodeId,
      targetNodeIds: ["30115"],
      pointBudget: 8,
    });

    expect(plan.reachable).toBe(true);
    expect(plan.allocatedPoints).toBeGreaterThan(0);
    expect(plan.allocatedPoints).toBeLessThanOrEqual(8);
  });
});
