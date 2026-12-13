import {
  SKILL_CATALOG_SCHEMA_VERSION,
  validateSkillCatalog,
  type SkillCatalog,
  type SkillGemAttribute,
  type SkillGemEntry,
} from "./schema";

export const GEM_TYPE_ZH_LABELS: Readonly<Record<string, string>> = {
  Support: "辅助宝石",
  Attack: "攻击",
  Spell: "法术",
  Buff: "增益 / 精魂",
  Minion: "召唤物",
  Warcry: "战吼",
  Blocking: "格挡",
  Totem: "图腾",
  Mark: "印记",
  Banner: "战旗",
  Command: "号令",
  Trigger: "触发",
  Trap: "陷阱",
  Link: "羁绊",
  Meta: "元技能",
  Shapeshift: "变身",
  Channelling: "持续吟唱",
};

export const GEM_TAG_ZH_LABELS: Readonly<Record<string, string>> = {
  Attack: "攻击",
  Spell: "法术",
  Support: "辅助",
  AoE: "范围",
  Projectile: "投射物",
  Melee: "近战",
  Strike: "打击",
  Slam: "猛击",
  Bow: "弓箭",
  Crossbow: "弩炮",
  Fire: "火焰",
  Cold: "冰霜",
  Lightning: "闪电",
  Chaos: "混沌",
  Physical: "物理",
  Duration: "持续时间",
  Channelling: "持续吟唱",
  Minion: "召唤物",
  Totem: "图腾",
  Warcry: "战吼",
  Curse: "诅咒",
  Mark: "印记",
  Aura: "光环",
  Herald: "捷光环",
  Trigger: "触发",
  Meta: "元技能",
  Nova: "新星",
  Travel: "位移",
  Payoff: "终结",
  Command: "号令",
  Persistent: "常驻",
  Shapeshift: "变身",
  Hazard: "地形危险",
  Buff: "增益",
};

/** Verified Chinese translations for representative PoE2 active & support gems. */
export const CORE_SKILL_ZH_NAMES: Readonly<Record<string, string>> = {
  "Ice Nova": "冰霜新星",
  "Leap Slam": "跃击",
  Spark: "电球",
  Fireball: "火球",
  "Lightning Arrow": "闪电箭矢",
  "Ice Shot": "冰霜射击",
  "Essence Drain": "灵魂吸取",
  Contagion: "瘟疫",
  Comet: "彗星",
  Frostbolt: "寒冰弹",
  Arc: "电弧",
  "Ball Lightning": "天雷之珠",
  "Flame Wall": "烈焰之墙",
  "Solar Orb": "炽日法球",
  "Herald of Ice": "寒冰之捷",
  "Herald of Thunder": "闪电之捷",
  "Herald of Ash": "灰烬之捷",
  Blink: "闪现",
  Earthquake: "地震",
  Earthshatter: "碎地重击",
  Sunder: "裂地之击",
  "Rolling Slam": "翻滚重击",
  "Bone Shatter": "碎骨",
  "Raise Zombie": "复苏僵尸",
  "Skeletal Sniper": "骷髅狙击手",
  "Skeletal Arsonist": "骷髅纵火者",
  "Raging Spirits": "愤怒狂灵",
  "Cast on Freeze": "冰冻时施放",
  "Cast on Shock": "感电时施放",
  "Cast on Critical": "暴击时施放",
  "Cast on Minion Death": "召唤物死亡时施放",
  Archmage: "大法师",
  "Ghost Dance": "鬼舞",
  "Grim Feast": "冷酷盛宴",
  "Wind Dancer": "风舞者",
  "Tempest Bell": "风暴之钟",
  "Falling Thunder": "落雷",
  "Ice Strike": "冰击",
  "Tempest Flurry": "暴风乱舞",
  "Fire Attunement": "火焰谐调",
  "Cold Attunement": "冰霜谐调",
  "Lightning Attunement": "闪电谐调",
  "Rapid Attacks I": "疾速攻击 I",
  "Rapid Casting I": "快速施法 I",
  "Concentrated Effect": "集中效应",
  "Magnified Effect": "扩大效应",
  "Controlled Destruction": "精准破坏",
  "Elemental Focus": "元素专注",
  Brutality: "残暴",
  Multishot: "多重射击",
  Scattershot: "散射",
  "Arcane Tempo": "奥术节奏",
  "Martial Tempo": "尚武节奏",
  Inspiration: "启迪",
};

export interface PobSkillEffectDetails {
  description?: string;
  castTime?: number;
  critChance?: number;
  cooldown?: number;
  costManaRange?: string;
  spiritReservation?: number;
  manaMultiplier?: number;
}

export interface ParsePobGemsOptions {
  gameVersion: string;
  accessedAt: string;
  upstreamCommit?: string;
  skillEffects?: ReadonlyMap<string, PobSkillEffectDetails>;
}

function cleanDescription(raw: string): string {
  return unescapeLuaString(raw).replace(/\\n/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Parse PoB `src/Data/Skills/*.lua` files into a map keyed by `grantedEffectId`.
 * Extracts descriptions, cast times, crit chances, cooldowns, mana cost ranges,
 * flat spirit reservations, and support mana multipliers.
 */
export function parsePobSkillEffectsLua(
  luaSources: readonly string[]
): Map<string, PobSkillEffectDetails> {
  const result = new Map<string, PobSkillEffectDetails>();

  for (const source of luaSources) {
    const lines = source.split(/\r?\n/);
    let currentId: string | null = null;
    let details: PobSkillEffectDetails = {};
    let manaCosts: number[] = [];

    const flushCurrent = () => {
      if (!currentId) return;
      if (manaCosts.length > 0) {
        const minCost = Math.min(...manaCosts);
        const maxCost = Math.max(...manaCosts);
        details.costManaRange = minCost === maxCost ? `${minCost}` : `${minCost} - ${maxCost}`;
      }
      if (Object.keys(details).length > 0) {
        result.set(currentId, details);
      }
      currentId = null;
      details = {};
      manaCosts = [];
    };

    for (const line of lines) {
      if (!currentId) {
        const headerMatch = /^skills\["([^"]+)"\]\s*=\s*\{\s*$/.exec(line);
        if (headerMatch?.[1]) {
          currentId = headerMatch[1];
          details = {};
          manaCosts = [];
        }
        continue;
      }

      if (/^\}\s*$/.test(line)) {
        flushCurrent();
        continue;
      }

      const descMatch = /^\tdescription\s*=\s*"((?:[^"\\]|\\.)*)",?\s*$/.exec(line);
      if (descMatch?.[1] && !details.description) {
        const cleaned = cleanDescription(descMatch[1]);
        if (cleaned) details.description = cleaned;
        continue;
      }

      const castMatch = /^\tcastTime\s*=\s*(\d+(?:\.\d+)?),?\s*$/.exec(line);
      if (castMatch?.[1] && details.castTime === undefined) {
        const val = Number.parseFloat(castMatch[1]);
        if (Number.isFinite(val) && val > 0) details.castTime = val;
        continue;
      }

      const levelMatch = /^\t\t\[(\d+)\]\s*=\s*\{(.+)\},?\s*$/.exec(line);
      if (levelMatch?.[1] && levelMatch[2]) {
        const lvl = Number.parseInt(levelMatch[1], 10);
        const body = levelMatch[2];

        const critMatch = /\bcritChance\s*=\s*(\d+(?:\.\d+)?)/.exec(body);
        if (critMatch?.[1] && details.critChance === undefined) {
          const val = Number.parseFloat(critMatch[1]);
          if (Number.isFinite(val) && val >= 0) details.critChance = val;
        }

        const cdMatch = /\bcooldown\s*=\s*(\d+(?:\.\d+)?)/.exec(body);
        if (cdMatch?.[1] && details.cooldown === undefined) {
          const val = Number.parseFloat(cdMatch[1]);
          if (Number.isFinite(val) && val > 0) details.cooldown = val;
        }

        const spiritMatch = /\bspiritReservationFlat\s*=\s*(\d+)/.exec(body);
        if (spiritMatch?.[1] && details.spiritReservation === undefined) {
          const val = Number.parseInt(spiritMatch[1], 10);
          if (Number.isFinite(val) && val >= 0) details.spiritReservation = val;
        }

        const multMatch = /\bmanaMultiplier\s*=\s*(-?\d+(?:\.\d+)?)/.exec(body);
        if (multMatch?.[1] && details.manaMultiplier === undefined) {
          const val = Number.parseFloat(multMatch[1]);
          if (Number.isFinite(val)) details.manaMultiplier = val;
        }

        const manaMatch = /\bMana\s*=\s*(\d+)/.exec(body);
        if (manaMatch?.[1] && lvl <= 20) {
          const val = Number.parseInt(manaMatch[1], 10);
          if (Number.isFinite(val) && val >= 0) manaCosts.push(val);
        }
      }
    }

    flushCurrent();
  }

  return result;
}

function unescapeLuaString(raw: string): string {
  return raw.replace(/\\"/g, '"').replace(/\\\\/g, "\\");
}

function toSkillSlug(input: string): string {
  return input
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function derivePrimaryAttribute(
  reqStr: number,
  reqDex: number,
  reqInt: number,
  tags: readonly string[]
): SkillGemAttribute {
  const maxReq = Math.max(reqStr, reqDex, reqInt);
  if (maxReq > 0) {
    if (reqStr === maxReq && reqStr > reqDex && reqStr > reqInt) return "STR";
    if (reqDex === maxReq && reqDex > reqStr && reqDex > reqInt) return "DEX";
    if (reqInt === maxReq && reqInt > reqStr && reqInt > reqDex) return "INT";
    if (reqStr === maxReq) return "STR";
    if (reqDex === maxReq) return "DEX";
    return "INT";
  }

  const tagSet = new Set(tags.map((t) => t.toLowerCase()));
  if (tagSet.has("strength")) return "STR";
  if (tagSet.has("dexterity")) return "DEX";
  if (tagSet.has("intelligence")) return "INT";
  return "NONE";
}

function compareStrings(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Parse `PathOfBuildingCommunity/PathOfBuilding-PoE2` `src/Data/Gems.lua`
 * into the repository's Zod-validated `SkillCatalog` JSON structure.
 */
export function parsePobGemsLua(luaSource: string, options: ParsePobGemsOptions): SkillCatalog {
  const lines = luaSource.split(/\r?\n/);
  const parsedRaw: Array<{
    key: string;
    strings: Record<string, string>;
    numbers: Record<string, number>;
    tags: string[];
  }> = [];

  let current: {
    key: string;
    strings: Record<string, string>;
    numbers: Record<string, number>;
    tags: string[];
  } | null = null;
  let inTags = false;

  for (const line of lines) {
    if (!current) {
      const startMatch = /^\t\["([^"]+)"\]\s*=\s*\{\s*$/.exec(line);
      if (startMatch?.[1]) {
        current = { key: startMatch[1], strings: {}, numbers: {}, tags: [] };
        inTags = false;
      }
      continue;
    }

    if (/^\t\},?\s*$/.test(line)) {
      parsedRaw.push(current);
      current = null;
      inTags = false;
      continue;
    }

    if (inTags) {
      if (/^\t\t\},?\s*$/.test(line)) {
        inTags = false;
        continue;
      }
      const tagMatch = /^\t\t\t([A-Za-z0-9_]+)\s*=\s*true,?\s*$/.exec(line);
      if (tagMatch?.[1]) {
        current.tags.push(tagMatch[1]);
      }
      continue;
    }

    if (/^\t\ttags\s*=\s*\{\s*$/.test(line)) {
      inTags = true;
      continue;
    }

    const strMatch = /^\t\t([A-Za-z0-9_]+)\s*=\s*"((?:[^"\\]|\\.)*)",?\s*$/.exec(line);
    if (strMatch?.[1] && strMatch[2] !== undefined) {
      current.strings[strMatch[1]] = unescapeLuaString(strMatch[2]);
      continue;
    }

    const numMatch = /^\t\t([A-Za-z0-9_]+)\s*=\s*(-?\d+),?\s*$/.exec(line);
    if (numMatch?.[1] && numMatch[2] !== undefined) {
      current.numbers[numMatch[1]] = Number.parseInt(numMatch[2], 10);
    }
  }

  const usedIds = new Map<string, number>();
  const gems: SkillGemEntry[] = [];

  for (const item of parsedRaw) {
    const name = item.strings.name?.trim();
    const gameId = (item.strings.gameId ?? item.key).trim();
    const variantId = (item.strings.variantId ?? name ?? item.key).trim();
    const grantedEffectId = (item.strings.grantedEffectId ?? variantId).trim();
    const gemType = (item.strings.gemType ?? "Unknown").trim();

    if (!name || !gameId || !variantId || !grantedEffectId) {
      continue;
    }

    const baseSlug = toSkillSlug(variantId) || toSkillSlug(name) || "gem";
    const seenCount = usedIds.get(baseSlug) ?? 0;
    usedIds.set(baseSlug, seenCount + 1);
    const id = seenCount === 0 ? baseSlug : `${baseSlug}-${seenCount + 1}`;

    const reqStr = Math.max(0, item.numbers.reqStr ?? 0);
    const reqDex = Math.max(0, item.numbers.reqDex ?? 0);
    const reqInt = Math.max(0, item.numbers.reqInt ?? 0);
    const tier = Math.max(0, item.numbers.Tier ?? 0);
    const naturalMaxLevel = Math.max(1, item.numbers.naturalMaxLevel ?? 1);
    const tagString = (item.strings.tagString ?? "").trim();
    const isSupport = gemType.toLowerCase() === "support" || item.tags.includes("support");
    const category = isSupport ? "support" : "active";
    const primaryAttribute = derivePrimaryAttribute(reqStr, reqDex, reqInt, item.tags);
    const zhName = CORE_SKILL_ZH_NAMES[name];
    const effectDetails = options.skillEffects?.get(grantedEffectId);

    const displayTags = tagString
      ? tagString
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : item.tags;

    gems.push({
      id,
      name,
      ...(zhName ? { zhName } : {}),
      ...(item.strings.baseTypeName?.trim()
        ? { baseTypeName: item.strings.baseTypeName.trim() }
        : {}),
      gameId,
      variantId,
      grantedEffectId,
      category,
      gemType,
      ...(item.strings.gemFamily?.trim() ? { gemFamily: item.strings.gemFamily.trim() } : {}),
      tagString,
      tags: displayTags,
      primaryAttribute,
      reqStr,
      reqDex,
      reqInt,
      tier,
      naturalMaxLevel,
      ...(item.strings.weaponRequirements?.trim()
        ? { weaponRequirements: item.strings.weaponRequirements.trim() }
        : {}),
      ...(effectDetails?.description ? { description: effectDetails.description } : {}),
      ...(effectDetails?.castTime !== undefined ? { castTime: effectDetails.castTime } : {}),
      ...(effectDetails?.critChance !== undefined ? { critChance: effectDetails.critChance } : {}),
      ...(effectDetails?.cooldown !== undefined ? { cooldown: effectDetails.cooldown } : {}),
      ...(effectDetails?.costManaRange ? { costManaRange: effectDetails.costManaRange } : {}),
      ...(effectDetails?.spiritReservation !== undefined
        ? { spiritReservation: effectDetails.spiritReservation }
        : {}),
      ...(effectDetails?.manaMultiplier !== undefined
        ? { manaMultiplier: effectDetails.manaMultiplier }
        : {}),
    });
  }

  gems.sort((a, b) => {
    if (a.category !== b.category) {
      return a.category === "active" ? -1 : 1;
    }
    if (a.tier !== b.tier) {
      return a.tier - b.tier;
    }
    return compareStrings(a.name, b.name) || compareStrings(a.id, b.id);
  });

  const commitNote = options.upstreamCommit
    ? `PathOfBuilding-PoE2 src/Data/Gems.lua (commit ${options.upstreamCommit}), parsed ${gems.length} PoE2 skill/support gems.`
    : `PathOfBuilding-PoE2 src/Data/Gems.lua, parsed ${gems.length} PoE2 skill/support gems.`;

  const catalog: SkillCatalog = {
    schemaVersion: SKILL_CATALOG_SCHEMA_VERSION,
    gameVersion: options.gameVersion,
    updatedAt: options.accessedAt,
    sources: [
      {
        name: "PathOfBuildingCommunity/PathOfBuilding-PoE2 (Gems.lua)",
        url: "https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2",
        license: "MIT (Code) / GGG Non-Commercial Reference (Game Data)",
        attribution:
          "Skill & support gem data extracted from PathOfBuildingCommunity/PathOfBuilding-PoE2; underlying Path of Exile 2 gem data belongs to Grinding Gear Games.",
        accessedAt: options.accessedAt,
        note: commitNote,
      },
    ],
    gems,
  };

  const validation = validateSkillCatalog(catalog);
  if (!validation.ok) {
    const preview = validation.errors
      .slice(0, 5)
      .map((err) => `${err.code} @ ${err.path}: ${err.message}`)
      .join("; ");
    throw new Error(`Parsed skill catalog failed schema validation: ${preview}`);
  }

  return validation.data;
}
