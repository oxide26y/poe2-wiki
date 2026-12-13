import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { validatePassiveTreeGraph, type PassiveTreeGraph } from "@/domain/passive-tree";
import { buildSearchDocuments, createMiniSearchIndex, runUnifiedSearch } from "@/domain/search";
import { parsePobGemsLua, parsePobSkillEffectsLua, validateSkillCatalog } from "@/domain/skills";

const OFFICIAL_SKILLS_PATH = path.resolve(process.cwd(), "data/skills/poe2-1.0.0.json");
const OFFICIAL_TREE_PATH = path.resolve(process.cwd(), "data/passive-tree/poe2-1.0.0.json");

describe("v1.5.0 Skills & Support Gems Catalog", () => {
  it("validates generated data/skills/poe2-1.0.0.json and verifies active/support counts plus enriched skill stats", () => {
    const raw = JSON.parse(fs.readFileSync(OFFICIAL_SKILLS_PATH, "utf8")) as unknown;
    const validation = validateSkillCatalog(raw);
    expect(validation.ok).toBe(true);

    if (validation.ok) {
      expect(validation.data.gems.length).toBeGreaterThanOrEqual(1200);
      const active = validation.data.gems.filter((g) => g.category === "active");
      const support = validation.data.gems.filter((g) => g.category === "support");
      expect(active.length).toBeGreaterThan(500);
      expect(support.length).toBeGreaterThan(600);

      const withDescriptions = validation.data.gems.filter((g) => Boolean(g.description));
      expect(withDescriptions.length).toBeGreaterThan(900);

      const iceNova = validation.data.gems.find((g) => g.name === "Ice Nova");
      expect(iceNova?.zhName).toBe("冰霜新星");
      expect(iceNova?.primaryAttribute).toBe("INT");

      const arc = validation.data.gems.find((g) => g.name === "Arc");
      expect(arc?.castTime).toBe(1.1);
      expect(arc?.critChance).toBe(9);
      expect(arc?.costManaRange).toBe("8 - 81");
      expect(arc?.description).toContain("Lightning");
    }
  });

  it("parses synthetic Skill effects Lua into grantedEffectId map", () => {
    const effects = parsePobSkillEffectsLua([
      `skills["ArcPlayer"] = {\n\tname = "Arc",\n\tdescription = "Arc lightning chain.",\n\tcastTime = 1.1,\n\tlevels = {\n\t\t[1] = { critChance = 9, cost = { Mana = 8, }, },\n\t\t[20] = { critChance = 9, cost = { Mana = 81, }, },\n\t},\n}`,
    ]);
    const arc = effects.get("ArcPlayer");
    expect(arc?.description).toBe("Arc lightning chain.");
    expect(arc?.castTime).toBe(1.1);
    expect(arc?.critChance).toBe(9);
    expect(arc?.costManaRange).toBe("8 - 81");
  });

  it("parses synthetic Lua entries cleanly including escaped strings and weapon requirements", () => {
    const sampleLua = `return {
\t["Metadata/Items/Gems/SkillGemLeapSlam"] = {
\t\tname = "Leap Slam",
\t\tbaseTypeName = "Leap Slam",
\t\tgameId = "Metadata/Items/Gems/SkillGemLeapSlam",
\t\tvariantId = "LeapSlam",
\t\tgrantedEffectId = "LeapSlamPlayer",
\t\ttags = {
\t\t\tstrength = true,
\t\t\tattack = true,
\t\t},
\t\tgemType = "Attack",
\t\ttagString = "Melee, Slam",
\t\tweaponRequirements = "One Hand Mace, Two Hand Mace",
\t\treqStr = 100,
\t\treqDex = 0,
\t\treqInt = 0,
\t\tTier = 7,
\t\tnaturalMaxLevel = 20,
\t},
\t["Metadata/Items/Gems/SupportRapid"] = {
\t\tname = "Rapid Attacks I",
\t\tgameId = "Metadata/Items/Gems/SupportGemMartialTempo",
\t\tvariantId = "RapidAttacksSupport",
\t\tgrantedEffectId = "SupportRapidAttacksPlayer",
\t\ttags = {
\t\t\tsupport = true,
\t\t},
\t\tgemType = "Support",
\t\tgemFamily = "Rapid Attacks",
\t\ttagString = "Attack",
\t\treqStr = 0,
\t\treqDex = 100,
\t\treqInt = 0,
\t\tTier = 1,
\t\tnaturalMaxLevel = 1,
\t},
}`;
    const parsed = parsePobGemsLua(sampleLua, {
      gameVersion: "1.0.0",
      accessedAt: "2026-12-14",
      upstreamCommit: "868135ae",
    });
    expect(parsed.gems).toHaveLength(2);
    expect(parsed.gems[0]?.id).toBe("leap-slam");
    expect(parsed.gems[0]?.zhName).toBe("跃击");
    expect(parsed.gems[1]?.category).toBe("support");
    expect(parsed.gems[1]?.primaryAttribute).toBe("DEX");
  });

  it("indexes skills into unified bilingual search and recalls by Chinese & English names", () => {
    const treeRaw = JSON.parse(fs.readFileSync(OFFICIAL_TREE_PATH, "utf8")) as unknown;
    const treeRes = validatePassiveTreeGraph(treeRaw);
    expect(treeRes.ok).toBe(true);

    const skillsRaw = JSON.parse(fs.readFileSync(OFFICIAL_SKILLS_PATH, "utf8")) as unknown;
    const skillsRes = validateSkillCatalog(skillsRaw);
    expect(skillsRes.ok).toBe(true);

    const docs = buildSearchDocuments(
      [],
      treeRes.ok ? (treeRes.data as PassiveTreeGraph) : ({} as PassiveTreeGraph),
      undefined,
      undefined,
      skillsRes.ok ? skillsRes.data : undefined
    );
    const index = createMiniSearchIndex(docs);

    const zhHit = runUnifiedSearch(index, "冰霜新星", { kind: "skill_gem" });
    expect(zhHit.items.some((i) => i.id === "skill:ice-nova")).toBe(true);

    const enHit = runUnifiedSearch(index, "Leap Slam", { kind: "skill_gem" });
    expect(enHit.items.some((i) => i.href === "/skills?gem=leap-slam")).toBe(true);
  });
});
