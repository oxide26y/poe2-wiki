import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  filterItems,
  getItemCategoryFacets,
  getItemSlotCounts,
  parsePobItemBasesLua,
  parsePobItemsData,
  parsePobUniquesLua,
  validateItemCatalog,
  type ItemCatalog,
} from "@/domain/items";
import { validatePassiveTreeGraph, type PassiveTreeGraph } from "@/domain/passive-tree";
import { buildSearchDocuments, createMiniSearchIndex, runUnifiedSearch } from "@/domain/search";

const OFFICIAL_ITEMS_PATH = path.resolve(process.cwd(), "data/items/poe2-1.0.0.json");
const OFFICIAL_TREE_PATH = path.resolve(process.cwd(), "data/passive-tree/poe2-1.0.0.json");

const RAW_POB_MARKUP_RE =
  /\{(?:tags|variant|range|version|group):|\{unscalable\}|\{desecrated\}|\b(?:unique|normal|magic|rare)\{/i;

const UNIQUE_METADATA_LEAK_PREFIXES = [
  "Variant:",
  "Source:",
  "League:",
  "Version:",
  "Requires Level",
  "Sockets:",
  "Limited to:",
  "Radius:",
  "Selected Variant:",
  "Has Alt Variant",
  "Selected Alt Variant",
  "Allow Duplicate Variants:",
  "Crafted:",
  "Implicits:",
  "Armour:",
  "Evasion:",
  "Energy Shield:",
] as const;

describe("v1.7.0 Equipment & Uniques Compendium Catalog", () => {
  it("validates real data/items/poe2-1.0.0.json across all slots, rarities, and metadata invariants", () => {
    const raw = JSON.parse(fs.readFileSync(OFFICIAL_ITEMS_PATH, "utf8")) as unknown;
    const validation = validateItemCatalog(raw);
    expect(validation.ok).toBe(true);
    if (!validation.ok) return;

    const catalog = validation.data;
    expect(catalog.status).toBe("verified");
    expect(catalog.isSample).toBe(false);
    expect(catalog.gameVersion).toBe("1.0.0");
    expect(catalog.lastVerifiedAt).toBeTruthy();
    expect(catalog.sources.length).toBeGreaterThanOrEqual(1);

    const bases = catalog.items.filter((i) => i.rarity === "base");
    const uniques = catalog.items.filter((i) => i.rarity === "unique");
    expect(bases.length).toBeGreaterThan(1000);
    expect(uniques.length).toBeGreaterThan(400);

    const slotCounts = getItemSlotCounts(catalog.items);
    expect(slotCounts.weapon).toBeGreaterThan(0);
    expect(slotCounts.armour).toBeGreaterThan(0);
    expect(slotCounts.accessory).toBeGreaterThan(0);
    expect(slotCounts.flask).toBeGreaterThan(0);
    expect(slotCounts.jewel).toBeGreaterThan(0);

    // Zero unresolved stats/mods or leaked raw PoB markup/metadata across ALL items
    for (const item of catalog.items) {
      expect(item.baseType.length).toBeGreaterThan(0);
      expect(item.category.length).toBeGreaterThan(0);
      expect(item.reqLevel).toBeGreaterThanOrEqual(0);

      for (const mod of [...item.implicitMods, ...item.explicitMods]) {
        expect(mod.trim().length).toBeGreaterThan(0);
        expect(RAW_POB_MARKUP_RE.test(mod), `Raw PoB markup in ${item.id}: ${mod}`).toBe(false);
        for (const prefix of UNIQUE_METADATA_LEAK_PREFIXES) {
          expect(
            mod.startsWith(prefix),
            `Metadata prefix "${prefix}" leaked into mods of ${item.id}: ${mod}`
          ).toBe(false);
        }
      }

      if (item.dropSource) {
        expect(
          RAW_POB_MARKUP_RE.test(item.dropSource),
          `Raw PoB markup in dropSource of ${item.id}: ${item.dropSource}`
        ).toBe(false);
      }
    }

    const headhunter = catalog.items.find((i) => i.id === "unique-headhunter");
    expect(headhunter?.zhName).toBe("猎首");
    expect(headhunter?.slot).toBe("accessory");

    const ghostwrithe = catalog.items.find((i) => i.id === "unique-ghostwrithe");
    expect(ghostwrithe?.zhName).toBe("幽魂之裹");
    expect(ghostwrithe?.defenceTypes).toContain("energy_shield");

    const wardItems = catalog.items.filter((i) => i.defenceTypes.includes("ward"));
    expect(wardItems.length).toBeGreaterThan(0);

    const charms = catalog.items.filter((i) => i.category === "Charm");
    expect(charms).toHaveLength(25);
    for (const charm of charms) {
      expect(charm.flaskStats?.buff?.length).toBeGreaterThan(0);
    }
  });

  it("parses synthetic PoB2 Bases & Uniques Lua fixtures including hidden bases, variants, Ward, and metadata filtering", () => {
    const syntheticBasesLua = `
itemBases["Metadata/Items/Armours/BodyArmours/RuneforgedPlate"] = {
\ttype = "Body Armour",
\tsubType = "Armour/Energy Shield",
\tname = "Runeforged Chain Mail",
\tsocketLimit = 4,
\ttags = { armour = true, body_armour = true, default = true, },
\timplicit = "{tags:life,resource}+(10-20) to maximum Life\\n{range:0.5}{desecrated}5% increased Armour",
\tarmour = { Armour = 25, Ward = 29, MovementPenalty = 0.04, },
\treq = { level = 16, str = 20, int = 20, },
}
itemBases["Metadata/Items/Armours/BodyArmours/HiddenAncientMail"] = {
\ttype = "Body Armour",
\tsubType = "Armour",
\thidden = true,
\tname = "Ancient Mail",
\tsocketLimit = 4,
\ttags = { armour = true, body_armour = true, },
\tarmour = { Armour = 120, },
\treq = { str = 50, },
}
itemBases["Metadata/Items/Weapons/OneHandWeapons/Wands/CrudeWand"] = {
\ttype = "Wand",
\tname = "Withered Wand",
\tsocketLimit = 2,
\ttags = { wand = true, },
\tweapon = { PhysicalMin = 5, PhysicalMax = 10, CritChanceBase = 7, AttackRateBase = 1.4, },
}
itemBases["Metadata/Items/Rings/TwoStone1"] = {
\ttype = "Ring",
\tname = "Two-Stone Ring",
\ttags = { ring = true, },
\timplicit = "{tags:elemental,resistance}+(12-16)% to Fire and Cold Resistances{unscalable}",
\treq = { level = 20, },
}
itemBases["Metadata/Items/Rings/TwoStone2"] = {
\ttype = "Ring",
\tname = "Two-Stone Ring",
\ttags = { ring = true, },
\timplicit = "+(12-16)% to Fire and Lightning Resistances",
\treq = { level = 20, },
}
itemBases["Metadata/Items/Flasks/ThawingCharm"] = {
\ttype = "Charm",
\tname = "Thawing Charm",
\ttags = { flask = true, charm = true, },
\tcharm = { duration = 3.5, chargesUsed = 20, chargesMax = 40, buff = { "Immune to Freeze" }, },
\treq = { level = 12, },
}
`;

    // parsePobItemBasesLua excludes hidden=true by default
    const publicBases = parsePobItemBasesLua(syntheticBasesLua);
    expect(publicBases.some((b) => b.name === "Ancient Mail")).toBe(false);
    expect(publicBases).toHaveLength(5);

    const charmBase = publicBases.find((b) => b.name === "Thawing Charm");
    expect(charmBase?.slot).toBe("flask");
    expect(charmBase?.flaskStats?.duration).toBe(3.5);
    expect(charmBase?.flaskStats?.chargesUsed).toBe(20);
    expect(charmBase?.flaskStats?.chargesMax).toBe(40);
    expect(charmBase?.flaskStats?.buff).toEqual(["Immune to Freeze"]);

    // Collision suffix on duplicate base names
    const rings = publicBases.filter((b) => b.name === "Two-Stone Ring");
    expect(rings.map((r) => r.id)).toEqual(["base-two-stone-ring", "base-two-stone-ring-2"]);
    expect(rings[0]?.implicitMods).toEqual(["+(12-16)% to Fire and Cold Resistances"]);

    // Ward + multi-line base implicit + tag extraction
    const wardBase = publicBases.find((b) => b.name === "Runeforged Chain Mail");
    expect(wardBase?.defenceTypes).toEqual(["armour", "ward"]);
    expect(wardBase?.defenceStats?.ward).toBe(29);
    expect(wardBase?.implicitMods).toEqual([
      "+(10-20) to maximum Life",
      "[Desecrated] 5% increased Armour",
    ]);
    expect(wardBase?.tags).toContain("life");
    expect(wardBase?.tags).not.toContain("default");
    expect(wardBase?.reqDex).toBe(0);

    // Omitted req table defaults to 0 across all fields
    const wandBase = publicBases.find((b) => b.name === "Withered Wand");
    expect(wandBase?.reqLevel).toBe(0);
    expect(wandBase?.reqStr).toBe(0);
    expect(wandBase?.reqDex).toBe(0);
    expect(wandBase?.reqInt).toBe(0);
    expect(wandBase?.weaponStats?.attackRate).toBe(1.4);

    // Hidden base fallback + unique parsing via parsePobItemsData & parsePobUniquesLua
    const syntheticUniquesLua = `
local items = {
[[
Decree of Loyalty
Ancient Mail
Variant: Pre 0.2.0
Variant: Current
Requires Level 45
Sockets: R R G B
Limited to: 1
League: Standard
Source: Drops from unique{The Arbiter} in normal{Burning Monolith}
Implicits: 1
{tags:armour}{range:0.5}+(15-25) to Armour
{variant:1}50% increased Armour
{variant:2}100% increased Armour
Armour: 240
Crafted: true
Has no Attribute Requirements
]],
[[
Morphing Vestments
{variant:1}Withered Wand
{variant:2}Runeforged Chain Mail
Variant: Legacy
Variant: Current
Version: 0.1.0
Implicits: 0
{version:1}{variant:1,2}{tags:chaos}+(20-30)% to Chaos Resistance
]],
--[[
Commented Out Unique
Ancient Mail
Implicits: 0
+100 to maximum Life
]],
}
`;

    const catalog = parsePobItemsData({
      baseLuaSources: [syntheticBasesLua],
      uniqueLuaSources: [syntheticUniquesLua],
      gameVersion: "1.0.0",
      accessedAt: "2026-12-14",
      upstreamCommit: "3d6df1a6",
    });

    expect(catalog.status).toBe("verified");
    expect(catalog.isSample).toBe(false);
    // 5 non-hidden bases + 2 uniques (commented-out --[[ ... ]] block ignored)
    expect(catalog.items).toHaveLength(7);
    expect(catalog.items.some((i) => i.name === "Commented Out Unique")).toBe(false);

    const decree = catalog.items.find((i) => i.id === "unique-decree-of-loyalty");
    expect(decree?.baseType).toBe("Ancient Mail");
    expect(decree?.slot).toBe("armour");
    expect(decree?.reqLevel).toBe(45);
    // "Has no Attribute Requirements" zeroes inherited reqStr=50
    expect(decree?.reqStr).toBe(0);
    expect(decree?.reqDex).toBe(0);
    expect(decree?.reqInt).toBe(0);
    expect(decree?.socketLimit).toBe(4);
    expect(decree?.limitedTo).toBe(1);
    expect(decree?.league).toBe("Standard");
    expect(decree?.dropSource).toBe("Drops from The Arbiter in Burning Monolith");
    expect(decree?.implicitMods).toEqual(["+(15-25) to Armour"]);
    expect(decree?.explicitMods).toEqual([
      "[Pre 0.2.0] 50% increased Armour",
      "[Current] 100% increased Armour",
      "Has no Attribute Requirements",
    ]);

    const morphing = catalog.items.find((i) => i.id === "unique-morphing-vestments");
    // Latest matching {variant:...} base line is Runeforged Chain Mail
    expect(morphing?.baseType).toBe("Runeforged Chain Mail");
    expect(morphing?.explicitMods).toEqual([
      "[0.1.0] [Legacy / Current] +(20-30)% to Chaos Resistance",
    ]);
    expect(morphing?.tags).toContain("chaos");

    // Also test direct parsePobUniquesLua with hidden bases included
    const allBases = parsePobItemBasesLua(syntheticBasesLua, { includeHidden: true });
    const directUniques = parsePobUniquesLua(syntheticUniquesLua, allBases);
    expect(directUniques).toHaveLength(2);
  });

  it("filters items accurately across slot, category, rarity, defenceType, attribute, and bilingual affix queries", () => {
    const raw = JSON.parse(fs.readFileSync(OFFICIAL_ITEMS_PATH, "utf8")) as ItemCatalog;

    const esUniqueArmours = filterItems(raw.items, {
      rarity: "unique",
      slot: "armour",
      category: "Body Armour",
      defenceType: "energy_shield",
      query: "Chaos Resistance",
    });
    expect(esUniqueArmours.some((i) => i.id === "unique-ghostwrithe")).toBe(true);
    expect(esUniqueArmours.every((i) => i.rarity === "unique" && i.slot === "armour")).toBe(true);

    // Hybrid defence filter matches items with >= 2 defenceTypes
    const hybrids = filterItems(raw.items, { defenceType: "hybrid" });
    expect(hybrids.length).toBeGreaterThan(0);
    expect(hybrids.every((i) => i.defenceTypes.length >= 2)).toBe(true);

    // None defence filter matches items with 0 defenceTypes
    const noDef = filterItems(raw.items, { defenceType: "none" });
    expect(noDef.length).toBeGreaterThan(0);
    expect(noDef.every((i) => i.defenceTypes.length === 0)).toBe(true);

    // Attribute filters
    const strArmours = filterItems(raw.items, {
      slot: "armour",
      defenceType: "armour",
      attribute: "STR",
    });
    expect(strArmours.length).toBeGreaterThan(0);
    expect(strArmours.every((i) => i.reqStr > 0)).toBe(true);

    const dexWeapons = filterItems(raw.items, { slot: "weapon", attribute: "DEX" });
    expect(dexWeapons.length).toBeGreaterThan(0);
    expect(dexWeapons.every((i) => i.reqDex > 0)).toBe(true);

    const intArmours = filterItems(raw.items, { slot: "armour", attribute: "INT" });
    expect(intArmours.length).toBeGreaterThan(0);
    expect(intArmours.every((i) => i.reqInt > 0)).toBe(true);

    const noAttr = filterItems(raw.items, { attribute: "NONE" });
    expect(noAttr.some((i) => i.id === "unique-headhunter")).toBe(true);
    expect(noAttr.every((i) => i.reqStr === 0 && i.reqDex === 0 && i.reqInt === 0)).toBe(true);

    // Bilingual affix expansion ("移速" -> "movement speed")
    const moveSpeedItems = filterItems(raw.items, { query: "移速" });
    expect(moveSpeedItems.length).toBeGreaterThan(0);
    expect(
      moveSpeedItems.some((i) =>
        [...i.implicitMods, ...i.explicitMods].some((m) =>
          m.toLowerCase().includes("movement speed")
        )
      )
    ).toBe(true);

    // Category facets scoped to slot
    const flaskFacets = getItemCategoryFacets(raw.items, "flask");
    expect(flaskFacets.map((f) => f.category).sort()).toEqual(["Charm", "Flask"]);

    // Short-token boundary & multi-token AND semantics (Gate 2 regression)
    expect(filterItems(raw.items, { query: "nonexistent_es_word" })).toHaveLength(0);

    const chargesHits = filterItems(raw.items, { query: "charges" });
    expect(chargesHits.length).toBeGreaterThan(0);
    for (const item of chargesHits) {
      const text = [
        item.id,
        item.name,
        item.zhName ?? "",
        item.baseType,
        item.category,
        item.subType ?? "",
        item.dropSource ?? "",
        item.league ?? "",
        ...item.tags,
        ...item.implicitMods,
        ...item.explicitMods,
      ]
        .join("\n")
        .toLowerCase();
      expect(text.includes("charges"), `Unexpected "charges" hit: ${item.id}`).toBe(true);
    }

    const axesHits = filterItems(raw.items, { query: "axes" });
    for (const item of axesHits) {
      const text = [
        item.id,
        item.name,
        item.zhName ?? "",
        item.baseType,
        item.category,
        item.subType ?? "",
        item.dropSource ?? "",
        item.league ?? "",
        ...item.tags,
        ...item.implicitMods,
        ...item.explicitMods,
      ]
        .join("\n")
        .toLowerCase();
      expect(text.includes("axes"), `Unexpected "axes" hit: ${item.id}`).toBe(true);
    }

    const esHits = filterItems(raw.items, { query: "es" });
    expect(esHits.some((i) => i.id === "unique-ghostwrithe")).toBe(true);

    const armourOnly = filterItems(raw.items, { query: "护甲" });
    const resistanceOnly = filterItems(raw.items, { query: "抗性" });
    const armourAndResistance = filterItems(raw.items, { query: "护甲 抗性" });
    expect(armourAndResistance.length).toBeGreaterThan(0);
    expect(armourAndResistance.length).toBeLessThan(armourOnly.length);
    expect(armourAndResistance.length).toBeLessThan(resistanceOnly.length);
    for (const item of armourAndResistance) {
      const text = [
        item.id,
        item.name,
        item.zhName ?? "",
        item.baseType,
        item.category,
        item.subType ?? "",
        item.dropSource ?? "",
        item.league ?? "",
        ...item.tags,
        ...item.implicitMods,
        ...item.explicitMods,
      ]
        .join("\n")
        .toLowerCase();
      const hasArmour = text.includes("armour") || text.includes("护甲");
      const hasResistance = text.includes("resistance") || text.includes("抗性");
      expect(hasArmour && hasResistance, `Expected AND match on ${item.id}`).toBe(true);
    }
  });

  it("indexes items into unified bilingual search and recalls by English name, baseType, and Chinese/affix queries", () => {
    const treeRaw = JSON.parse(fs.readFileSync(OFFICIAL_TREE_PATH, "utf8")) as unknown;
    const treeRes = validatePassiveTreeGraph(treeRaw);
    expect(treeRes.ok).toBe(true);

    const itemsRaw = JSON.parse(fs.readFileSync(OFFICIAL_ITEMS_PATH, "utf8")) as unknown;
    const itemsRes = validateItemCatalog(itemsRaw);
    expect(itemsRes.ok).toBe(true);
    if (!itemsRes.ok) return;

    const docs = buildSearchDocuments(
      [],
      treeRes.ok ? (treeRes.data as PassiveTreeGraph) : ({} as PassiveTreeGraph),
      undefined,
      undefined,
      undefined,
      itemsRes.data
    );
    const itemDocs = docs.filter((d) => d.kind === "item");
    expect(itemDocs).toHaveLength(itemsRes.data.items.length);

    const index = createMiniSearchIndex(docs);

    const enNameHit = runUnifiedSearch(index, "Widowhail", { kind: "item" });
    expect(enNameHit.items.some((i) => i.id === "item:unique-widowhail")).toBe(true);
    expect(enNameHit.items[0]?.href).toBe("/items?item=unique-widowhail");

    const baseTypeHit = runUnifiedSearch(index, "Stellar Amulet", { kind: "item" });
    expect(
      baseTypeHit.items.some(
        (i) => i.id === "item:base-stellar-amulet" || i.id === "item:unique-astramentis"
      )
    ).toBe(true);

    const zhHit = runUnifiedSearch(index, "幽魂之裹", { kind: "item" });
    expect(zhHit.items.some((i) => i.id === "item:unique-ghostwrithe")).toBe(true);

    const affixHit = runUnifiedSearch(index, "能量护盾", { kind: "item" });
    expect(affixHit.items.length).toBeGreaterThan(0);
  });
});
