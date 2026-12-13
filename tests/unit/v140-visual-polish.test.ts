import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  localizeAttributeLabel,
  validateAscendancyCatalog,
  validatePassiveTreeGraph,
  type PassiveTreeGraph,
} from "@/domain/passive-tree";

const OFFICIAL_TREE_PATH = path.resolve(process.cwd(), "data/passive-tree/poe2-1.0.0.json");
const OFFICIAL_ASC_PATH = path.resolve(process.cwd(), "data/ascendancies/poe2-1.0.0.json");

describe("v1.4.0 Web Visual & UX Polish (arcs + attribute i18n)", () => {
  it("stores validated orbital arc geometry on official PoE2 main tree and ascendancy edges", () => {
    const mainRaw = JSON.parse(fs.readFileSync(OFFICIAL_TREE_PATH, "utf8")) as PassiveTreeGraph;
    const mainValidation = validatePassiveTreeGraph(mainRaw);
    expect(mainValidation.ok).toBe(true);

    const curvedMainEdges = mainRaw.edges.filter((e) => e.arc !== undefined);
    expect(curvedMainEdges.length).toBeGreaterThan(1000);
    for (const edge of curvedMainEdges.slice(0, 20)) {
      expect(Number.isFinite(edge.arc?.cx)).toBe(true);
      expect(Number.isFinite(edge.arc?.cy)).toBe(true);
      expect(edge.arc?.radius).toBeGreaterThan(0);
    }

    const ascRaw = JSON.parse(fs.readFileSync(OFFICIAL_ASC_PATH, "utf8")) as unknown;
    const ascValidation = validateAscendancyCatalog(ascRaw);
    expect(ascValidation.ok).toBe(true);
    if (ascValidation.ok) {
      const curvedAscEdges = ascValidation.data.ascendancies.reduce(
        (sum, entry) => sum + entry.graph.edges.filter((e) => e.arc !== undefined).length,
        0
      );
      expect(curvedAscEdges).toBeGreaterThan(20);
    }
  });

  it("localizes canonical PoE2 1.0.0 keys, pattern fallbacks, and preserves Chinese sample labels", () => {
    expect(localizeAttributeLabel("to_any_attribute", "+5 to any Attribute")).toBe(
      "任意属性（力量/敏捷/智力）"
    );
    expect(localizeAttributeLabel("pct_increased_armour", "% increased Armour")).toBe("护甲提高");
    expect(
      localizeAttributeLabel(
        "pct_faster_start_of_energy_shield_recharge",
        "% faster start of Energy Shield Recharge"
      )
    ).toBe("能量护盾充能开始速度加快");

    // Pattern-based fallback for unmapped English modifiers
    expect(localizeAttributeLabel("custom_cold_dot", "% increased Cold Damage")).toBe(
      "冰霜伤害提高"
    );
    expect(localizeAttributeLabel("custom_more_armour", "% more Armour")).toBe("护甲总增");

    // Preserve already-Chinese sample labels verbatim
    expect(localizeAttributeLabel("physical_flat", "基础物理点伤")).toBe("基础物理点伤");
  });
});
