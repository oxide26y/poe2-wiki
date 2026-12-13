import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  computeHighlightedNodeIds,
  deleteSavedBuild,
  parseSavedBuildLibrary,
  renameSavedBuild,
  serializeSavedBuildLibrary,
  upsertSavedBuild,
  validatePassiveTreeGraph,
  type SavedPassiveBuild,
} from "@/domain/passive-tree";

function makeBuild(id: string, name: string): SavedPassiveBuild {
  return {
    id,
    name,
    datasetId: "official-poe2-1.0.0",
    ascendancyId: null,
    startNodeId: "47175",
    targetNodeIds: ["52"],
    pointBudget: 40,
    benefitWeights: {},
    savedAt: "2026-12-14",
  };
}

describe("Milestone A (v1.2.0): Build library & canvas cluster highlighting", () => {
  it("validates, persists, upserts, renames, deletes builds and falls back cleanly on corrupt JSON", () => {
    expect(parseSavedBuildLibrary(null)).toEqual([]);
    expect(parseSavedBuildLibrary("{bad json")).toEqual([]);
    expect(parseSavedBuildLibrary('{"version":"9.9.9","builds":[]}')).toEqual([]);

    let builds = upsertSavedBuild([], makeBuild("b1", "泰坦护盾方案"));
    builds = upsertSavedBuild(builds, makeBuild("b2", "风暴编织者"));
    expect(builds.map((b) => b.id)).toEqual(["b2", "b1"]);

    builds = renameSavedBuild(builds, "b1", "狂热誓言主力");
    expect(builds.find((b) => b.id === "b1")?.name).toBe("狂热誓言主力");

    const serialized = serializeSavedBuildLibrary(builds);
    const restored = parseSavedBuildLibrary(serialized);
    expect(restored).toHaveLength(2);
    expect(restored.find((b) => b.id === "b1")?.name).toBe("狂热誓言主力");

    builds = deleteSavedBuild(restored, "b2");
    expect(builds.map((b) => b.id)).toEqual(["b1"]);
  });

  it("computes official PoE2 1.0.0 cluster highlight node IDs by kind and bilingual search query", () => {
    const raw = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), "data/passive-tree/poe2-1.0.0.json"), "utf8")
    );
    const validated = validatePassiveTreeGraph(raw);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;

    expect(computeHighlightedNodeIds(validated.data, "none", "").size).toBe(0);

    const keystones = computeHighlightedNodeIds(validated.data, "keystone", "");
    expect(keystones.has("52")).toBe(true);
    expect(keystones.size).toBeGreaterThan(15);

    const sockets = computeHighlightedNodeIds(validated.data, "jewel_socket", "");
    expect(sockets.has("344")).toBe(true);

    const shieldCluster = computeHighlightedNodeIds(validated.data, "search", "护盾");
    expect(shieldCluster.size).toBeGreaterThan(10);
  });
});
