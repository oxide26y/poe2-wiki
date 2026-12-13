import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  decodeShareQueryParams,
  encodeShareQueryParams,
  parseSavedBuildLibrary,
  serializeSavedBuildLibrary,
  type SavedPassiveBuild,
} from "@/domain/passive-tree";
import {
  classifySupportCompatibility,
  decodeSkillLinksParam,
  encodeSkillLinksParam,
  evaluateBuildSkillLinks,
  evaluateSkillLinkGroup,
  parseManaCostRange,
  rankSupportsForActiveSkill,
  validateSkillCatalog,
  type SkillGemEntry,
} from "@/domain/skills";

function loadRealSkillGems(): {
  gems: SkillGemEntry[];
  byId: Map<string, SkillGemEntry>;
} {
  const raw = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), "data/skills/poe2-1.0.0.json"), "utf8")
  ) as unknown;
  const validated = validateSkillCatalog(raw);
  if (!validated.ok) {
    throw new Error("Expected poe2-1.0.0.json to pass skill catalog validation");
  }
  const byId = new Map<string, SkillGemEntry>();
  for (const gem of validated.data.gems) {
    byId.set(gem.id, gem);
  }
  return { gems: validated.data.gems, byId };
}

describe("v1.6.0 BD Skill Linker domain engine", () => {
  const { gems, byId } = loadRealSkillGems();

  it("classifies support compatibility into matched, universal, and other tiers", () => {
    const arc = byId.get("arc")!;
    const rapidCasting = byId.get("rapid-casting-support")!;
    const ahnsCitadel = byId.get("ahns-citadel-support")!;
    const ancestralCall = byId.get("ancestral-call-support-three")!;

    expect(arc.gemType).toBe("Spell");
    expect(classifySupportCompatibility(arc, rapidCasting)).toEqual({
      tier: "matched",
      matchedTags: ["Spell"],
    });

    expect(classifySupportCompatibility(arc, ahnsCitadel)).toEqual({
      tier: "universal",
      matchedTags: [],
    });

    expect(classifySupportCompatibility(arc, ancestralCall)).toEqual({
      tier: "other",
      matchedTags: [],
    });
  });

  it("ranks supports with compatibleOnly filtering and Chinese keyword matching", () => {
    const arc = byId.get("arc")!;
    const compatible = rankSupportsForActiveSkill(arc, gems, { compatibleOnly: true });
    expect(compatible.length).toBeGreaterThan(20);
    expect(compatible.every((item) => item.tier !== "other")).toBe(true);
    expect(compatible.some((item) => item.gem.id === "ancestral-call-support-three")).toBe(false);

    const allWithQuery = rankSupportsForActiveSkill(arc, gems, {
      query: "闪电",
      compatibleOnly: true,
    });
    expect(allWithQuery.length).toBeGreaterThan(0);

    const excluded = rankSupportsForActiveSkill(arc, gems, {
      query: "Rapid Casting",
      compatibleOnly: true,
      excludeIds: new Set(["rapid-casting-support"]),
    });
    expect(excluded.some((item) => item.gem.id === "rapid-casting-support")).toBe(false);
  });

  it("evaluates multiplicative cost multipliers, mana range estimates, and Spirit reservations", () => {
    expect(parseManaCostRange("8 - 81")).toEqual({ min: 8, max: 81 });
    expect(parseManaCostRange("12")).toEqual({ min: 12, max: 12 });
    expect(parseManaCostRange(undefined)).toBeNull();

    const arcEval = evaluateSkillLinkGroup(
      {
        id: "link-1",
        activeGemId: "arc",
        supportGemIds: ["zenith-support"],
      },
      byId
    );
    expect(arcEval).not.toBeNull();
    expect(arcEval?.costMultiplierPct).toBe(120);
    expect(arcEval?.costDeltaPct).toBe(20);
    expect(arcEval?.estimatedManaRange).toEqual({
      min: 10,
      max: 97,
      label: "10 - 97",
    });

    // Two +20% supports compound multiplicatively: 1.2 * 1.2 = 1.44 -> 144%
    const compoundEval = evaluateSkillLinkGroup(
      {
        id: "link-comp",
        activeGemId: "arc",
        supportGemIds: ["zenith-support", "fiery-death-support"],
      },
      byId
    );
    expect(compoundEval?.costMultiplierPct).toBe(144);
    expect(compoundEval?.costDeltaPct).toBe(44);

    // Herald of Ice (30 Spirit) + Clarity I (10 Spirit) -> 40 Spirit
    const heraldEval = evaluateSkillLinkGroup(
      {
        id: "link-2",
        activeGemId: "herald-of-ice",
        supportGemIds: ["clarity-support"],
      },
      byId
    );
    expect(heraldEval?.spiritReservation).toBe(40);
  });

  it("aggregates total Spirit and detects duplicate support / gemFamily warnings across groups", () => {
    const summary = evaluateBuildSkillLinks(
      [
        {
          id: "g1",
          activeGemId: "herald-of-ice",
          supportGemIds: ["clarity-support", "zenith-support"],
        },
        {
          id: "g2",
          activeGemId: "archmage",
          supportGemIds: ["clarity-support"],
        },
      ],
      byId
    );

    expect(summary.groups).toHaveLength(2);
    // 30 + 10 + 100 + 10 = 150 Spirit
    expect(summary.totalSpiritReservation).toBe(150);
    expect(summary.duplicateSupportWarnings).toHaveLength(1);
    expect(summary.duplicateSupportWarnings[0]?.groupIndexes).toEqual([0, 1]);
  });

  it("encodes and decodes compact ?links= URL params with bounds and backward compatibility", () => {
    const encoded = encodeSkillLinksParam([
      {
        id: "a",
        activeGemId: "arc",
        supportGemIds: ["zenith-support", "rapid-casting-support", "zenith-support", "arc"],
      },
      {
        id: "b",
        activeGemId: "herald-of-ice",
        supportGemIds: ["clarity-support"],
      },
    ]);
    expect(encoded).toBe("arc.zenith-support.rapid-casting-support~herald-of-ice.clarity-support");

    const decoded = decodeSkillLinksParam(encoded);
    expect(decoded).toEqual([
      {
        id: "link-1",
        activeGemId: "arc",
        supportGemIds: ["zenith-support", "rapid-casting-support"],
      },
      {
        id: "link-2",
        activeGemId: "herald-of-ice",
        supportGemIds: ["clarity-support"],
      },
    ]);

    const qs = encodeShareQueryParams({
      dataset: "sample",
      start: "start-marauder",
      targets: ["notable-1"],
      budget: 8,
      links: decoded,
    });
    const urlParams = new URLSearchParams(qs);
    const restored = decodeShareQueryParams({
      dataset: urlParams.get("dataset") ?? undefined,
      start: urlParams.get("start") ?? undefined,
      targets: urlParams.get("targets") ?? undefined,
      budget: urlParams.get("budget") ?? undefined,
      links: urlParams.get("links") ?? undefined,
    });
    expect(restored.links).toEqual(decoded);

    // Bounds clamping: max 6 groups, max 5 supports
    const oversized = Array.from({ length: 8 }, (_, idx) => `active-${idx}.s1.s2.s3.s4.s5.s6`).join(
      "~"
    );
    const clamped = decodeSkillLinksParam(oversized);
    expect(clamped).toHaveLength(6);
    expect(clamped?.[0]?.supportGemIds).toHaveLength(5);
    expect(decodeSkillLinksParam("bad token!@#~ok-gem.ok-sup")).toEqual([
      { id: "link-1", activeGemId: "ok-gem", supportGemIds: ["ok-sup"] },
    ]);
  });

  it("persists SavedPassiveBuild with optional skillLinks while staying compatible with legacy builds", () => {
    const legacyBuild: SavedPassiveBuild = {
      id: "legacy-1",
      name: "旧版纯天赋方案",
      datasetId: "official-poe2-1.0.0",
      ascendancyId: null,
      startNodeId: "47175",
      targetNodeIds: ["52"],
      pointBudget: 40,
      benefitWeights: {},
      savedAt: "2026-12-14",
    };
    const buildWithLinks: SavedPassiveBuild = {
      ...legacyBuild,
      id: "v16-1",
      name: "电弧大法师构筑",
      skillLinks: [
        { id: "link-1", activeGemId: "arc", supportGemIds: ["zenith-support"] },
        { id: "link-2", activeGemId: "herald-of-ice", supportGemIds: ["clarity-support"] },
      ],
    };

    const raw = serializeSavedBuildLibrary([buildWithLinks, legacyBuild]);
    const parsed = parseSavedBuildLibrary(raw);
    expect(parsed).toHaveLength(2);
    expect(parsed[0]?.skillLinks).toEqual(buildWithLinks.skillLinks);
    expect(parsed[1]?.skillLinks).toBeUndefined();
  });
});
