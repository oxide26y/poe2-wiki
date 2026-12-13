/** Verified PoE2 bilingual terminology, abbreviation, and keystone synonym groups. */
export const POE2_SYNONYM_GROUPS: readonly (readonly string[])[] = [
  ["es", "能量护盾", "护盾", "energy shield"],
  ["感电", "触电", "shock"],
  ["冻结", "冰冻", "freeze", "frozen"],
  ["冰缓", "chill"],
  ["点燃", "ignite"],
  ["眩晕", "晕眩", "重度眩晕", "轻度眩晕", "stun", "heavy stun", "light stun"],
  ["护甲", "armour", "armor"],
  ["闪避", "evasion"],
  ["格挡", "block"],
  ["偏斜", "deflect", "deflection"],
  ["狂热誓言", "zealot's oath", "zealots oath"],
  ["永恒青春", "eternal youth"],
  ["钢铁反射", "iron reflexes"],
  ["坚定不移", "unwavering stance"],
  ["天赋树", "passive tree", "passive skill tree"],
  ["基石", "keystone"],
  ["核心", "notable"],
  ["珠宝槽", "jewel socket"],
  ["物理伤害", "physical damage"],
  ["元素伤害", "elemental damage"],
  ["暴击", "crit", "critical"],
  ["命中", "accuracy"],
  ["必中", "resolute technique"],
  ["生命", "血量", "life", "hp"],
  ["魔力", "蓝量", "mana"],
  ["精魂", "spirit"],
  ["流血", "bleed", "bleeding"],
  ["中毒", "毒", "poison"],
  ["异灵之体", "ci", "chaos inoculation"],
  ["瓦尔冥约", "vaal pact"],
  ["受击回馈", "回馈", "recoup"],
  ["偷取", "吸血", "leech"],
  ["先祖契约", "ancestral bond"],
];

export interface ExpandedBilingualQuery {
  normalizedQuery: string;
  expandedTerms: string[];
  matchedSynonyms: string[];
}

/** Expand a user search query with bilingual PoE2 synonyms and abbreviations. */
export function expandBilingualQuery(query: string): ExpandedBilingualQuery {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return { normalizedQuery: "", expandedTerms: [], matchedSynonyms: [] };
  }

  const expandedSet = new Set<string>();
  const matchedSet = new Set<string>();

  for (const group of POE2_SYNONYM_GROUPS) {
    const matchesGroup = group.some((term) => {
      const lower = term.toLowerCase();
      if (lower.length <= 2) {
        // Require whole-token boundary for short abbreviations like "es" or "hp"
        const escaped = lower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i").test(normalizedQuery);
      }
      return normalizedQuery.includes(lower);
    });

    if (matchesGroup) {
      for (const term of group) {
        const lower = term.toLowerCase();
        if (lower !== normalizedQuery) {
          expandedSet.add(term);
        }
        matchedSet.add(term);
      }
    }
  }

  return {
    normalizedQuery,
    expandedTerms: Array.from(expandedSet),
    matchedSynonyms: Array.from(matchedSet),
  };
}
