import { CATEGORY_ZH_LABELS } from "./pob-items-parser";
import type { DefenceType, ItemEntry, ItemSlot } from "./schema";

export type ItemRarityFilter = "all" | "base" | "unique";
export type ItemSlotFilter = "all" | ItemSlot;
export type DefenceFilterOption = "all" | DefenceType | "hybrid" | "none";
export type AttributeFilterOption = "ALL" | "STR" | "DEX" | "INT" | "NONE";

export interface ItemFilterState {
  rarity: ItemRarityFilter;
  slot: ItemSlotFilter;
  category: "all" | string;
  defenceType: DefenceFilterOption;
  attribute: AttributeFilterOption;
  query: string;
}

export interface ItemSlotCounts {
  all: number;
  weapon: number;
  armour: number;
  accessory: number;
  flask: number;
  jewel: number;
}

export interface ItemCategoryFacet {
  category: string;
  slug: string;
  zhLabel: string;
  count: number;
}

export const DEFAULT_ITEM_FILTER_STATE: ItemFilterState = {
  rarity: "all",
  slot: "all",
  category: "all",
  defenceType: "all",
  attribute: "ALL",
  query: "",
};

const AFFIX_BILINGUAL_EXPANSIONS: ReadonlyArray<readonly [string, readonly string[]]> = [
  ["护甲", ["armour"]],
  ["闪避", ["evasion"]],
  ["能量护盾", ["energy shield"]],
  ["护盾", ["energy shield"]],
  ["es", ["energy shield"]],
  ["护佑", ["ward"]],
  ["生命", ["life"]],
  ["血量", ["life"]],
  ["魔力", ["mana"]],
  ["蓝量", ["mana"]],
  ["精魂", ["spirit"]],
  ["抗性", ["resistance", "resistances"]],
  ["移动速度", ["movement speed"]],
  ["移速", ["movement speed"]],
  ["暴击", ["critical"]],
  ["混沌", ["chaos"]],
  ["火焰", ["fire"]],
  ["冰霜", ["cold"]],
  ["闪电", ["lightning"]],
  ["物理", ["physical"]],
  ["攻速", ["attack speed"]],
  ["施法速度", ["cast speed"]],
  ["召唤", ["minion"]],
  ["格挡", ["block"]],
];

/** Convert an item category label (e.g. "Body Armour") into a URL/testid-safe kebab-case slug. */
export function slugifyItemCategory(category: string): string {
  return category
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildSearchHaystack(item: ItemEntry): string {
  const categoryZh = CATEGORY_ZH_LABELS[item.category] ?? "";
  return [
    item.id,
    item.name,
    item.zhName ?? "",
    item.baseType,
    item.category,
    categoryZh,
    item.subType ?? "",
    item.dropSource ?? "",
    item.league ?? "",
    ...item.tags,
    ...item.implicitMods,
    ...item.explicitMods,
  ]
    .filter(Boolean)
    .join("\n")
    .toLowerCase();
}

function expandQueryToken(token: string): string[] {
  const lower = token.toLowerCase();
  const variants = new Set<string>([lower]);

  for (const [needle, targets] of AFFIX_BILINGUAL_EXPANSIONS) {
    let matches = lower === needle;
    if (!matches && needle.length >= 2) {
      if (/^[a-z0-9]+$/.test(needle)) {
        // Require non-word boundaries (including underscore) so short tokens like "es"
        // do not collide with substrings in "resistances", "axes", "charges", "nonexistent_es_word", etc.
        const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        matches = new RegExp(`(?:^|[^a-z0-9_])${escaped}(?:$|[^a-z0-9_])`).test(lower);
      } else {
        matches = lower.includes(needle);
      }
    }
    if (matches) {
      for (const target of targets) {
        variants.add(target);
      }
    }
  }

  return Array.from(variants);
}

function matchesItemQuery(item: ItemEntry, rawQuery: string): boolean {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return true;

  const haystack = buildSearchHaystack(item);
  if (haystack.includes(trimmed)) return true;

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  if (tokens.length === 1) {
    const wholeExpanded = expandQueryToken(trimmed);
    if (wholeExpanded.some((variant) => haystack.includes(variant))) {
      return true;
    }
  }

  return tokens.every((token) => {
    const tokenVariants = expandQueryToken(token);
    return tokenVariants.some((variant) => haystack.includes(variant));
  });
}

function matchesDefenceFilter(item: ItemEntry, defenceType: DefenceFilterOption): boolean {
  if (defenceType === "all") return true;
  if (defenceType === "hybrid") return item.defenceTypes.length >= 2;
  if (defenceType === "none") return item.defenceTypes.length === 0;
  return item.defenceTypes.includes(defenceType);
}

function matchesAttributeFilter(item: ItemEntry, attribute: AttributeFilterOption): boolean {
  if (attribute === "ALL") return true;
  if (attribute === "NONE") {
    return item.reqStr === 0 && item.reqDex === 0 && item.reqInt === 0;
  }
  if (attribute === "STR") return item.reqStr > 0;
  if (attribute === "DEX") return item.reqDex > 0;
  if (attribute === "INT") return item.reqInt > 0;
  return true;
}

/** Filter PoE2 equipment & unique items across rarity, slot, category, defence, attribute, and affix query. */
export function filterItems(
  items: readonly ItemEntry[],
  filters: Partial<ItemFilterState> = {}
): ItemEntry[] {
  const rarity = filters.rarity ?? "all";
  const slot = filters.slot ?? "all";
  const category = filters.category ?? "all";
  const defenceType = filters.defenceType ?? "all";
  const attribute = filters.attribute ?? "ALL";
  const query = filters.query ?? "";

  const normalizedCategorySlug = category !== "all" ? slugifyItemCategory(category) : null;

  return items.filter((item) => {
    if (rarity !== "all" && item.rarity !== rarity) return false;
    if (slot !== "all" && item.slot !== slot) return false;
    if (
      category !== "all" &&
      item.category !== category &&
      slugifyItemCategory(item.category) !== normalizedCategorySlug
    ) {
      return false;
    }
    if (!matchesDefenceFilter(item, defenceType)) return false;
    if (!matchesAttributeFilter(item, attribute)) return false;
    if (!matchesItemQuery(item, query)) return false;
    return true;
  });
}

/** Compute item counts per equipment slot. */
export function getItemSlotCounts(items: readonly ItemEntry[]): ItemSlotCounts {
  const counts: ItemSlotCounts = {
    all: items.length,
    weapon: 0,
    armour: 0,
    accessory: 0,
    flask: 0,
    jewel: 0,
  };

  for (const item of items) {
    counts[item.slot] += 1;
  }

  return counts;
}

/** Compute sorted category facets scoped to the active slot filter. */
export function getItemCategoryFacets(
  items: readonly ItemEntry[],
  slot: ItemSlotFilter = "all"
): ItemCategoryFacet[] {
  const map = new Map<string, number>();

  for (const item of items) {
    if (slot !== "all" && item.slot !== slot) continue;
    map.set(item.category, (map.get(item.category) ?? 0) + 1);
  }

  return Array.from(map.entries())
    .map(([category, count]) => ({
      category,
      slug: slugifyItemCategory(category),
      zhLabel: CATEGORY_ZH_LABELS[category] ?? category,
      count,
    }))
    .sort((a, b) =>
      b.count !== a.count ? b.count - a.count : a.category.localeCompare(b.category)
    );
}
