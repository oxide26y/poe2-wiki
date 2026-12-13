/**
 * Pure TypeScript localization helpers for PoE2 passive tree attribute keys & labels.
 * Zero React/DOM/Node dependencies.
 */

export const POE2_ATTRIBUTE_ZH_MAP: Readonly<Record<string, string>> = {
  // Core Attributes
  to_any_attribute: "任意属性（力量/敏捷/智力）",
  to_strength: "力量",
  to_dexterity: "敏捷",
  to_intelligence: "智力",
  to_strength_and_dexterity: "力量与敏捷",
  to_strength_and_intelligence: "力量与智力",
  to_dexterity_and_intelligence: "敏捷与智力",
  pct_increased_attributes: "全属性提高",

  // Life, Mana, Spirit & Energy Shield
  to_maximum_life: "最大生命",
  pct_increased_maximum_life: "最大生命提高",
  pct_increased_life_regeneration_rate: "生命回复速率提高",
  pct_of_maximum_life_regenerated_per_second: "每秒回复最大生命",
  pct_increased_life_recovery_from_flasks: "药剂生命回复提高",
  to_maximum_mana: "最大魔力",
  pct_increased_maximum_mana: "最大魔力提高",
  pct_increased_mana_regeneration_rate: "魔力回复速率提高",
  pct_increased_mana_cost_efficiency: "魔力消耗效率提高",
  to_spirit: "精魂",
  pct_increased_spirit: "精魂提高",
  to_maximum_energy_shield: "最大能量护盾",
  pct_increased_maximum_energy_shield: "最大能量护盾提高",
  pct_faster_start_of_energy_shield_recharge: "能量护盾充能开始速度加快",
  pct_increased_energy_shield_recharge_rate: "能量护盾充能速率提高",

  // Defenses: Armour, Evasion, Deflection, Block, Stun & Resistances
  pct_increased_armour: "护甲提高",
  pct_increased_evasion_rating: "闪避值提高",
  pct_increased_armour_and_evasion_rating: "护甲与闪避值提高",
  pct_increased_armour_and_energy_shield: "护甲与能量护盾提高",
  pct_increased_evasion_and_energy_shield: "闪避值与能量护盾提高",
  gain_deflection_rating_equal_to_pct_of_evasion_rating: "获得等同于闪避值比例的偏斜值",
  pct_of_armour_also_applies_to_elemental_damage: "护甲亦作用于元素伤害比例",
  pct_increased_block_chance: "格挡几率提高",
  pct_increased_stun_threshold: "眩晕门槛提高",
  pct_increased_stun_buildup: "眩晕累积提高",
  pct_reduced_slowing_potency_of_debuffs_on_you: "自身负面状态的减速效果降低",
  pct_to_fire_resistance: "火焰抗性",
  pct_to_cold_resistance: "冰霜抗性",
  pct_to_lightning_resistance: "闪电抗性",
  pct_to_chaos_resistance: "混沌抗性",
  pct_to_all_elemental_resistances: "所有元素抗性",
  pct_increased_movement_speed: "移动速度提高",

  // Offense: Damage Types
  pct_increased_damage: "伤害提高",
  pct_increased_physical_damage: "物理伤害提高",
  pct_increased_attack_damage: "攻击伤害提高",
  pct_increased_spell_damage: "法术伤害提高",
  pct_increased_elemental_damage: "元素伤害提高",
  pct_increased_fire_damage: "火焰伤害提高",
  pct_increased_cold_damage: "冰霜伤害提高",
  pct_increased_lightning_damage: "闪电伤害提高",
  pct_increased_chaos_damage: "混沌伤害提高",
  pct_increased_projectile_damage: "投射物伤害提高",
  pct_increased_melee_damage: "近战伤害提高",
  pct_increased_area_damage: "范围伤害提高",
  pct_increased_damage_over_time: "持续伤害提高",

  // Speed, Crit, Accuracy & Area
  pct_increased_attack_speed: "攻击速度提高",
  pct_increased_cast_speed: "施法速度提高",
  pct_increased_attack_and_cast_speed: "攻击与施法速度提高",
  pct_increased_critical_hit_chance: "暴击几率提高",
  pct_increased_critical_spell_hit_chance: "法术暴击几率提高",
  pct_increased_critical_damage_bonus: "暴击伤害加成提高",
  pct_increased_accuracy_rating: "命中值提高",
  pct_increased_area_of_effect: "效果范围提高",
  pct_increased_area_of_effect_for_attacks: "攻击效果范围提高",
  pct_increased_area_of_effect_for_spells: "法术效果范围提高",

  // Ailments, Duration & Utility
  pct_increased_skill_effect_duration: "技能效果持续时间提高",
  pct_increased_cooldown_recovery_rate: "冷却回复速度提高",
  pct_increased_freeze_buildup: "冰冻累积提高",
  pct_increased_flammability_magnitude: "易燃强度提高",
  pct_increased_chance_to_shock: "感电几率提高",
  pct_increased_shock_magnitude: "感电强度提高",
  pct_increased_chance_to_bleed: "流血几率提高",
  pct_increased_chance_to_poison: "中毒几率提高",
  pct_increased_ailment_threshold: "异常状态门槛提高",

  // Minions & Totems
  minions_deal_pct_increased_damage: "召唤物造成的伤害提高",
  minions_have_pct_increased_maximum_life: "召唤物最大生命提高",
  minions_have_pct_increased_attack_and_cast_speed: "召唤物攻击与施法速度提高",
  pct_increased_totem_damage: "图腾伤害提高",
  pct_increased_totem_placement_speed: "图腾放置速度提高",
};

const TERM_PHRASE_REPLACEMENTS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\bEnergy Shield Recharge Rate\b/gi, "能量护盾充能速率"],
  [/\bMaximum Energy Shield\b/gi, "最大能量护盾"],
  [/\bEnergy Shield\b/gi, "能量护盾"],
  [/\bMaximum Life\b/gi, "最大生命"],
  [/\bLife Regeneration Rate\b/gi, "生命回复速率"],
  [/\bMaximum Mana\b/gi, "最大魔力"],
  [/\bMana Regeneration Rate\b/gi, "魔力回复速率"],
  [/\bAll Elemental Resistances\b/gi, "所有元素抗性"],
  [/\bFire Resistance\b/gi, "火焰抗性"],
  [/\bCold Resistance\b/gi, "冰霜抗性"],
  [/\bLightning Resistance\b/gi, "闪电抗性"],
  [/\bChaos Resistance\b/gi, "混沌抗性"],
  [/\bMovement Speed\b/gi, "移动速度"],
  [/\bAttack Speed\b/gi, "攻击速度"],
  [/\bCast Speed\b/gi, "施法速度"],
  [/\bCritical Damage Bonus\b/gi, "暴击伤害加成"],
  [/\bCritical Hit Chance\b/gi, "暴击几率"],
  [/\bAccuracy Rating\b/gi, "命中值"],
  [/\bEvasion Rating\b/gi, "闪避值"],
  [/\bBlock Chance\b/gi, "格挡几率"],
  [/\bStun Threshold\b/gi, "眩晕门槛"],
  [/\bStun Buildup\b/gi, "眩晕累积"],
  [/\bFreeze Buildup\b/gi, "冰冻累积"],
  [/\bFlammability Magnitude\b/gi, "易燃强度"],
  [/\bPhysical Damage\b/gi, "物理伤害"],
  [/\bElemental Damage\b/gi, "元素伤害"],
  [/\bFire Damage\b/gi, "火焰伤害"],
  [/\bCold Damage\b/gi, "冰霜伤害"],
  [/\bLightning Damage\b/gi, "闪电伤害"],
  [/\bChaos Damage\b/gi, "混沌伤害"],
  [/\bAttack Damage\b/gi, "攻击伤害"],
  [/\bSpell Damage\b/gi, "法术伤害"],
  [/\bProjectile Damage\b/gi, "投射物伤害"],
  [/\bMelee Damage\b/gi, "近战伤害"],
  [/\bArea of Effect\b/gi, "效果范围"],
  [/\bSkill Effect Duration\b/gi, "技能效果持续时间"],
  [/\bCooldown Recovery Rate\b/gi, "冷却回复速度"],
  [/\bMinions\b/gi, "召唤物"],
  [/\bArmour\b/gi, "护甲"],
  [/\bStrength\b/gi, "力量"],
  [/\bDexterity\b/gi, "敏捷"],
  [/\bIntelligence\b/gi, "智力"],
  [/\bSpirit\b/gi, "精魂"],
  [/\bDamage\b/gi, "伤害"],
];

function translateEnglishTerm(phrase: string): string {
  let out = phrase.trim();
  for (const [pattern, replacement] of TERM_PHRASE_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

/**
 * Localize a PoE2 passive tree attribute label to Chinese.
 * - Preserves already-Chinese labels cleanly (e.g., sample graph attributes).
 * - Checks canonical key dictionary first, then applies structured PoE2 stat template rules.
 * - Falls back to `rawLabel` (or `key`) when no translation rule matches.
 */
export function localizeAttributeLabel(key: string, rawLabel?: string): string {
  const normalizedKey = key.trim();
  const trimmedLabel = rawLabel?.trim() ?? "";

  if (trimmedLabel && /[\u4e00-\u9fff]/.test(trimmedLabel)) {
    return trimmedLabel;
  }

  const mapped = POE2_ATTRIBUTE_ZH_MAP[normalizedKey];
  if (mapped) {
    return mapped;
  }

  if (!trimmedLabel) {
    return normalizedKey || key;
  }

  const incMatch = /^%?\s*increased\s+(.+)$/i.exec(trimmedLabel);
  if (incMatch?.[1]) {
    return `${translateEnglishTerm(incMatch[1])}提高`;
  }

  const redMatch = /^%?\s*reduced\s+(.+)$/i.exec(trimmedLabel);
  if (redMatch?.[1]) {
    return `${translateEnglishTerm(redMatch[1])}降低`;
  }

  const moreMatch = /^%?\s*more\s+(.+)$/i.exec(trimmedLabel);
  if (moreMatch?.[1]) {
    return `${translateEnglishTerm(moreMatch[1])}总增`;
  }

  const lessMatch = /^%?\s*less\s+(.+)$/i.exec(trimmedLabel);
  if (lessMatch?.[1]) {
    return `${translateEnglishTerm(lessMatch[1])}总降`;
  }

  const toMatch = /^(?:\+?\s*[#%]*\s*to\s+)(.+)$/i.exec(trimmedLabel);
  if (toMatch?.[1]) {
    return translateEnglishTerm(toMatch[1]);
  }

  return trimmedLabel;
}
