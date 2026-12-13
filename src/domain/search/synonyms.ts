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
  ["升华", "ascendancy"],
  ["战士", "warrior"],
  ["泰坦", "titan"],
  ["战争使者", "warbringer"],
  ["奇塔弗铁匠", "smith of kitava"],
  ["女巫", "witch"],
  ["狱火师", "infernalist"],
  ["血法师", "blood mage"],
  ["巫妖", "lich"],
  ["女术士", "魔巫", "sorceress"],
  ["风暴编织者", "stormweaver"],
  ["时空法师", "时术师", "chronomancer"],
  ["游侠", "ranger"],
  ["锐眼", "deadeye"],
  ["追猎者", "药侠", "pathfinder"],
  ["女猎手", "huntress"],
  ["亚马逊", "amazon"],
  ["仪式师", "ritualist"],
  ["佣兵", "mercenary"],
  ["猎巫人", "witchhunter"],
  ["宝石军团", "gemling legionnaire"],
  ["战术家", "tactician"],
  ["武僧", "monk"],
  ["祈求者", "invoker"],
  ["夏乌拉侍僧", "acolyte of chayula"],
  ["德鲁伊", "druid"],
  ["先知", "oracle"],
  ["萨满", "shaman"],
  ["暗影", "shadow"],
  ["刺客", "assassin"],
  ["决斗者", "duelist"],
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
