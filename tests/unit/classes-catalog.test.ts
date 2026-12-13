import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { validateClassCatalog } from "@/domain/classes";
import { buildSearchDocuments, createMiniSearchIndex, runUnifiedSearch } from "@/domain/search";
import {
  getOfficialAscendancyCatalog,
  getOfficialPassiveTreeGraph,
  loadAndValidateWikiArticles,
} from "@/services/wiki-repository";

describe("Milestone B (v1.3.0): Official PoE2 1.0.0 classes & ascendancies catalog", () => {
  it("validates generated data/classes/poe2-1.0.0.json with 12 classes and 26 ascendancies", () => {
    const raw = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), "data/classes/poe2-1.0.0.json"), "utf8")
    );
    const validated = validateClassCatalog(raw);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;

    expect(validated.data.classes).toHaveLength(12);
    const ascCount = validated.data.classes.reduce((sum, c) => sum + c.ascendancies.length, 0);
    expect(ascCount).toBe(26);

    const warrior = validated.data.classes.find((c) => c.classId === "warrior");
    expect(warrior).toMatchObject({
      zhName: "战士",
      baseStr: 15,
      baseDex: 7,
      baseInt: 7,
      primaryAttributes: ["STR"],
    });
    expect(warrior?.ascendancies.map((a) => a.ascendancyId)).toEqual([
      "Warrior1",
      "Warrior2",
      "Warrior3",
    ]);

    const witch = validated.data.classes.find((c) => c.classId === "witch");
    expect(witch).toMatchObject({
      zhName: "女巫",
      baseStr: 7,
      baseDex: 7,
      baseInt: 15,
      primaryAttributes: ["INT"],
    });
  });

  it("indexes class profiles in unified search and recalls 战士 -> class:warrior", async () => {
    const raw = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), "data/classes/poe2-1.0.0.json"), "utf8")
    );
    const classCatalogRes = validateClassCatalog(raw);
    expect(classCatalogRes.ok).toBe(true);
    if (!classCatalogRes.ok) return;

    const [articlesRes, officialGraph, ascendancyCatalog] = await Promise.all([
      loadAndValidateWikiArticles(),
      getOfficialPassiveTreeGraph(),
      getOfficialAscendancyCatalog(),
    ]);
    expect(articlesRes.ok).toBe(true);
    if (!articlesRes.ok) return;

    const docs = buildSearchDocuments(
      articlesRes.articles,
      officialGraph,
      ascendancyCatalog,
      classCatalogRes.data
    );
    const index = createMiniSearchIndex(docs);
    const hit = runUnifiedSearch(index, "战士", { kind: "wiki" });
    expect(
      hit.items.some((item) => item.id === "class:warrior" && item.href === "/classes/warrior")
    ).toBe(true);
  });
});
