import {
  ITEM_CATALOG_SCHEMA_VERSION,
  validateItemCatalog,
  type DefenceType,
  type ItemCatalog,
  type ItemDefenceStats,
  type ItemEntry,
  type ItemFlaskStats,
  type ItemRarity,
  type ItemSlot,
  type ItemWeaponStats,
} from "./schema";

export const SLOT_ZH_LABELS: Readonly<Record<ItemSlot, string>> = {
  weapon: "武器",
  armour: "防具",
  accessory: "饰品",
  flask: "药剂 / 护符",
  jewel: "珠宝",
};

export const CATEGORY_ZH_LABELS: Readonly<Record<string, string>> = {
  "One Hand Axe": "单手斧",
  "Two Hand Axe": "双手斧",
  Bow: "弓",
  Claw: "爪",
  Crossbow: "战弩",
  Dagger: "匕首",
  "Fishing Rod": "鱼竿",
  Flail: "链锤",
  "One Hand Mace": "单手锤",
  "Two Hand Mace": "双手锤",
  Sceptre: "短杖",
  Spear: "长矛",
  Staff: "长杖",
  "One Hand Sword": "单手剑",
  "Two Hand Sword": "双手剑",
  Talisman: "魔符",
  Trap: "陷阱",
  Wand: "法杖",
  "Body Armour": "胸甲",
  Helmet: "头盔",
  Gloves: "手套",
  Boots: "鞋子",
  Shield: "盾牌",
  Focus: "法器",
  Amulet: "项链",
  Ring: "戒指",
  Belt: "腰带",
  Quiver: "箭袋",
  Flask: "药剂",
  Charm: "护符",
  Jewel: "珠宝",
};

export const DEFENCE_TYPE_ZH_LABELS: Readonly<Record<DefenceType, string>> = {
  armour: "护甲",
  evasion: "闪避",
  energy_shield: "能量护盾",
  ward: "护佑",
};

export const RARITY_ZH_LABELS: Readonly<Record<ItemRarity, string>> = {
  base: "底材 Base",
  unique: "暗金 Unique",
};

/** Verified Chinese translations for representative PoE2 items & uniques. */
export const CORE_ITEM_ZH_NAMES: Readonly<Record<string, string>> = {
  Headhunter: "猎首",
  Mageblood: "魔血",
  "Tabula Rasa": "无尽之衣",
  Lifesprig: "生机之枝",
  Goldrim: "金缕帽",
  Wanderlust: "苦行之履",
  "Ventor's Gamble": "赌神芬多",
  Ingenuity: "独创",
  Astramentis: "均衡之符",
  "Atziri's Splendour": "阿兹里的荣耀",
  "Dream Fragments": "梦语之痕",
  "Kalandra's Touch": "卡兰德之触",
  Temporalis: "时空之物",
  "Pillar of the Caged God": "囚神杵",
  Ghostwrithe: "幽魂之裹",
  Widowhail: "寡妇之雹",
  "Queen of the Forest": "森林之后",
  Tangletongue: "缠舌",
  Oaksworn: "誓木盾",
  "The Searing Touch": "灼热之触",
  "The Whispering Ice": "冰语",
  "Olroth's Resolve": "奥尔罗斯的决心",
  "Controlled Metamorphosis": "受控蜕变",
  "Grand Spectrum": "巨光谱",
  "Heroic Tragedy": "英雄悲剧",
  "Morior Invictus": "不败莫里奥",
  "Crimson Amulet": "绯红项链",
  "Stellar Amulet": "星辰项链",
  "Breach Ring": "裂隙戒指",
  "Ultimate Life Flask": "终极生命药剂",
  "Ultimate Mana Flask": "终极魔力药剂",
};

const TYPE_TO_SLOT: Readonly<Record<string, ItemSlot>> = {
  "One Hand Axe": "weapon",
  "Two Hand Axe": "weapon",
  Bow: "weapon",
  Claw: "weapon",
  Crossbow: "weapon",
  Dagger: "weapon",
  "Fishing Rod": "weapon",
  Flail: "weapon",
  "One Hand Mace": "weapon",
  "Two Hand Mace": "weapon",
  Sceptre: "weapon",
  Spear: "weapon",
  Staff: "weapon",
  "One Hand Sword": "weapon",
  "Two Hand Sword": "weapon",
  Talisman: "weapon",
  Trap: "weapon",
  Wand: "weapon",
  "Body Armour": "armour",
  Helmet: "armour",
  Gloves: "armour",
  Boots: "armour",
  Shield: "armour",
  Focus: "armour",
  Amulet: "accessory",
  Ring: "accessory",
  Belt: "accessory",
  Quiver: "accessory",
  Flask: "flask",
  Charm: "flask",
  Jewel: "jewel",
};

const UNIQUE_METADATA_PREFIXES = [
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

export interface ParsePobBasesOptions {
  includeHidden?: boolean;
}

export interface ParsePobItemsOptions {
  baseLuaSources: readonly string[];
  uniqueLuaSources: readonly string[];
  gameVersion: string;
  accessedAt: string;
  upstreamCommit?: string;
}

function unescapeLuaString(raw: string): string {
  return raw.replace(/\\n/g, "\n").replace(/\\"/g, '"').replace(/\\\\/g, "\\");
}

function toKebabSlug(input: string): string {
  const slug = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "item";
}

function allocateUniqueId(
  basePrefix: "base" | "unique",
  name: string,
  usedIds: Map<string, number>
): string {
  const baseId = `${basePrefix}-${toKebabSlug(name)}`;
  const count = usedIds.get(baseId) ?? 0;
  usedIds.set(baseId, count + 1);
  return count === 0 ? baseId : `${baseId}-${count + 1}`;
}

function compareStrings(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function parseNumberMap(tableBody: string): Record<string, number> {
  const out: Record<string, number> = {};
  const re = /\b([A-Za-z0-9_]+)\s*=\s*(-?\d+(?:\.\d+)?)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(tableBody)) !== null) {
    const key = match[1];
    const raw = match[2];
    if (!key || raw === undefined) continue;
    const val = Number.parseFloat(raw);
    if (Number.isFinite(val)) {
      out[key] = val;
    }
  }
  return out;
}

function parseStringArrayFromLuaTable(tableBody: string): string[] {
  const items: string[] = [];
  const re = /"((?:[^"\\]|\\.)*)"/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(tableBody)) !== null) {
    if (match[1] !== undefined) {
      const unescaped = unescapeLuaString(match[1]).trim();
      if (unescaped) items.push(unescaped);
    }
  }
  return items;
}

function extractBraceTable(body: string, fieldName: string): string | null {
  const fieldStartRe = new RegExp(`^${fieldName}\\s*=\\s*\\{`);
  let depth = 0;
  let inQuotes = false;
  let escaped = false;

  for (let i = 0; i < body.length; i++) {
    const ch = body[i]!;
    if (inQuotes) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inQuotes = false;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
      continue;
    }

    if (depth === 0) {
      const prevChar = i === 0 ? "" : body[i - 1]!;
      const isIdentifierBoundary = i === 0 || !/[A-Za-z0-9_]/.test(prevChar);
      if (isIdentifierBoundary && body.startsWith(fieldName, i)) {
        const match = fieldStartRe.exec(body.slice(i));
        if (match) {
          const contentStart = i + match[0].length;
          let innerDepth = 1;
          let innerInQuotes = false;
          let innerEscaped = false;
          for (let j = contentStart; j < body.length; j++) {
            const innerCh = body[j]!;
            if (innerInQuotes) {
              if (innerEscaped) {
                innerEscaped = false;
              } else if (innerCh === "\\") {
                innerEscaped = true;
              } else if (innerCh === '"') {
                innerInQuotes = false;
              }
            } else {
              if (innerCh === '"') {
                innerInQuotes = true;
              } else if (innerCh === "{") {
                innerDepth++;
              } else if (innerCh === "}") {
                innerDepth--;
                if (innerDepth === 0) {
                  return body.slice(contentStart, j);
                }
              }
            }
          }
          return null;
        }
      }
    }

    if (ch === "{") {
      depth++;
    } else if (ch === "}" && depth > 0) {
      depth--;
    }
  }

  return null;
}

function stripLuaBlockComments(source: string): string {
  return source.replace(/--\[(=*)\[[\s\S]*?\]\1\]/g, "");
}

function deriveDefenceTypes(
  defenceStats: ItemDefenceStats | undefined,
  subType: string | undefined
): DefenceType[] {
  const types: DefenceType[] = [];
  if (defenceStats) {
    if ((defenceStats.armour ?? 0) > 0) types.push("armour");
    if ((defenceStats.evasion ?? 0) > 0) types.push("evasion");
    if ((defenceStats.energyShield ?? 0) > 0) types.push("energy_shield");
    if ((defenceStats.ward ?? 0) > 0) types.push("ward");
  }
  if (types.length === 0 && subType) {
    const lower = subType.toLowerCase();
    if (lower.includes("armour")) types.push("armour");
    if (lower.includes("evasion")) types.push("evasion");
    if (lower.includes("energy shield")) types.push("energy_shield");
    if (lower.includes("ward")) types.push("ward");
  }
  return types;
}

function cleanSourceText(raw: string): string {
  return raw
    .replace(/\b(?:unique|normal|magic|rare)\{([^}]*)\}/g, "$1")
    .replace(/\{[^}]*\}/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanModLine(
  rawLine: string,
  options: {
    variantLabels?: readonly string[];
    versionLabels?: readonly string[];
    extractedTags?: Set<string>;
  } = {}
): string {
  const prefixes: string[] = [];
  let isDesecrated = false;

  // Extract PoB metadata tags and variant/version markers before stripping
  const stripped = rawLine.replace(/\{([^}]*)\}/g, (_full, inner: string) => {
    const colonIdx = inner.indexOf(":");
    const tagKey = (colonIdx >= 0 ? inner.slice(0, colonIdx) : inner).trim().toLowerCase();
    const tagVal = colonIdx >= 0 ? inner.slice(colonIdx + 1).trim() : "";

    if (tagKey === "tags" && tagVal && options.extractedTags) {
      for (const token of tagVal.split(",")) {
        const cleanTag = token.trim();
        if (cleanTag) options.extractedTags.add(cleanTag);
      }
    } else if (tagKey === "variant" && tagVal && options.variantLabels?.length) {
      const names = tagVal
        .split(",")
        .map((idxStr) => {
          const idx = Number.parseInt(idxStr.trim(), 10);
          return Number.isFinite(idx) && idx >= 1 ? options.variantLabels![idx - 1] : undefined;
        })
        .filter((v): v is string => Boolean(v));
      if (names.length > 0) {
        prefixes.push(`[${names.join(" / ")}]`);
      }
    } else if (tagKey === "version" && tagVal && options.versionLabels?.length) {
      const names = tagVal
        .split(",")
        .map((idxStr) => {
          const idx = Number.parseInt(idxStr.trim(), 10);
          return Number.isFinite(idx) && idx >= 1 ? options.versionLabels![idx - 1] : undefined;
        })
        .filter((v): v is string => Boolean(v));
      if (names.length > 0) {
        prefixes.push(`[${names.join(" / ")}]`);
      }
    } else if (tagKey === "desecrated") {
      isDesecrated = true;
    }

    return "";
  });

  if (isDesecrated) {
    prefixes.push("[Desecrated]");
  }

  const body = stripped.replace(/\s+/g, " ").trim();
  if (!body) return "";
  return prefixes.length > 0 ? `${prefixes.join(" ")} ${body}` : body;
}

interface ParsedBaseEntryInternal {
  entry: ItemEntry;
  hidden: boolean;
}

function parseBaseEntriesInternal(luaSources: readonly string[]): ParsedBaseEntryInternal[] {
  const records: ParsedBaseEntryInternal[] = [];
  const entryRegex = /itemBases\["([^"]+)"\]\s*=\s*\{([\s\S]*?)^\}/gm;

  for (const rawSource of luaSources) {
    const source = stripLuaBlockComments(rawSource);
    let match: RegExpExecArray | null;
    entryRegex.lastIndex = 0;

    while ((match = entryRegex.exec(source)) !== null) {
      const gameId = match[1]?.trim();
      const body = match[2] ?? "";
      if (!gameId) continue;

      const nameMatch = /^\s*name\s*=\s*"((?:[^"\\]|\\.)*)"/m.exec(body);
      const typeMatch = /^\s*type\s*=\s*"((?:[^"\\]|\\.)*)"/m.exec(body);
      if (!nameMatch?.[1] || !typeMatch?.[1]) continue;

      const name = unescapeLuaString(nameMatch[1]).trim();
      const category = unescapeLuaString(typeMatch[1]).trim();
      const slot = TYPE_TO_SLOT[category];
      if (!name || !slot) {
        // Excludes non-equipment types such as Coin / Incursion Limb if passed
        continue;
      }

      const hidden = /^\s*hidden\s*=\s*true\b/m.test(body);
      const subTypeMatch = /^\s*subType\s*=\s*"((?:[^"\\]|\\.)*)"/m.exec(body);
      const subType = subTypeMatch?.[1] ? unescapeLuaString(subTypeMatch[1]).trim() : undefined;

      const qualityMatch = /^\s*quality\s*=\s*(\d+)/m.exec(body);
      const quality = qualityMatch?.[1] ? Number.parseInt(qualityMatch[1], 10) : undefined;

      const socketLimitMatch = /^\s*socketLimit\s*=\s*(\d+)/m.exec(body);
      const socketLimit = socketLimitMatch?.[1]
        ? Number.parseInt(socketLimitMatch[1], 10)
        : undefined;

      const spiritMatch = /^\s*spirit\s*=\s*(\d+)/m.exec(body);
      const spirit = spiritMatch?.[1] ? Number.parseInt(spiritMatch[1], 10) : undefined;

      const charmLimitMatch = /^\s*charmLimit\s*=\s*(\d+)/m.exec(body);
      const charmLimit = charmLimitMatch?.[1] ? Number.parseInt(charmLimitMatch[1], 10) : undefined;

      const tagsTable = extractBraceTable(body, "tags");
      const tagsSet = new Set<string>();
      if (tagsTable) {
        for (const tm of tagsTable.matchAll(/([A-Za-z0-9_]+)\s*=\s*true/g)) {
          if (tm[1] && tm[1] !== "default") {
            tagsSet.add(tm[1]);
          }
        }
      }

      const variantTable = extractBraceTable(body, "variantList");
      const variants = variantTable ? parseStringArrayFromLuaTable(variantTable) : undefined;

      const implicitMatch = /^\s*implicit\s*=\s*"((?:[^"\\]|\\.)*)"/m.exec(body);
      const implicitMods: string[] = [];
      if (implicitMatch?.[1]) {
        const rawImplicit = unescapeLuaString(implicitMatch[1]);
        for (const line of rawImplicit.split(/\r?\n/)) {
          const cleaned = cleanModLine(line, {
            variantLabels: variants,
            extractedTags: tagsSet,
          });
          if (cleaned) implicitMods.push(cleaned);
        }
      }

      const reqTable = extractBraceTable(body, "req");
      const reqNums = reqTable ? parseNumberMap(reqTable) : {};
      const reqLevel = Math.max(0, Math.trunc(reqNums.level ?? 0));
      const reqStr = Math.max(0, Math.trunc(reqNums.str ?? 0));
      const reqDex = Math.max(0, Math.trunc(reqNums.dex ?? 0));
      const reqInt = Math.max(0, Math.trunc(reqNums.int ?? 0));

      const weaponTable = extractBraceTable(body, "weapon");
      let weaponStats: ItemWeaponStats | undefined;
      if (weaponTable) {
        const w = parseNumberMap(weaponTable);
        const candidate: ItemWeaponStats = {
          ...(w.PhysicalMin !== undefined ? { physicalMin: w.PhysicalMin } : {}),
          ...(w.PhysicalMax !== undefined ? { physicalMax: w.PhysicalMax } : {}),
          ...(w.FireMin !== undefined ? { fireMin: w.FireMin } : {}),
          ...(w.FireMax !== undefined ? { fireMax: w.FireMax } : {}),
          ...(w.ColdMin !== undefined ? { coldMin: w.ColdMin } : {}),
          ...(w.ColdMax !== undefined ? { coldMax: w.ColdMax } : {}),
          ...(w.LightningMin !== undefined ? { lightningMin: w.LightningMin } : {}),
          ...(w.LightningMax !== undefined ? { lightningMax: w.LightningMax } : {}),
          ...(w.ChaosMin !== undefined ? { chaosMin: w.ChaosMin } : {}),
          ...(w.ChaosMax !== undefined ? { chaosMax: w.ChaosMax } : {}),
          ...(w.CritChanceBase !== undefined ? { critChance: w.CritChanceBase } : {}),
          ...(w.AttackRateBase !== undefined && w.AttackRateBase > 0
            ? { attackRate: w.AttackRateBase }
            : {}),
          ...(w.Range !== undefined ? { range: w.Range } : {}),
          ...(w.ReloadTimeBase !== undefined ? { reloadTime: w.ReloadTimeBase } : {}),
        };
        if (Object.keys(candidate).length > 0) {
          weaponStats = candidate;
        }
      }

      const armourTable = extractBraceTable(body, "armour");
      let defenceStats: ItemDefenceStats | undefined;
      if (armourTable) {
        const a = parseNumberMap(armourTable);
        const candidate: ItemDefenceStats = {
          ...(a.Armour !== undefined ? { armour: a.Armour } : {}),
          ...(a.Evasion !== undefined ? { evasion: a.Evasion } : {}),
          ...(a.EnergyShield !== undefined ? { energyShield: a.EnergyShield } : {}),
          ...(a.Ward !== undefined ? { ward: a.Ward } : {}),
          ...(a.BlockChance !== undefined ? { blockChance: a.BlockChance } : {}),
          ...(a.MovementPenalty !== undefined ? { movementPenalty: a.MovementPenalty } : {}),
        };
        if (Object.keys(candidate).length > 0) {
          defenceStats = candidate;
        }
      }

      const flaskTable = extractBraceTable(body, "flask");
      const charmTable = extractBraceTable(body, "charm");
      let flaskStats: ItemFlaskStats | undefined;
      if (flaskTable) {
        const f = parseNumberMap(flaskTable);
        const candidate: ItemFlaskStats = {
          ...(f.life !== undefined ? { life: f.life } : {}),
          ...(f.mana !== undefined ? { mana: f.mana } : {}),
          ...(f.duration !== undefined ? { duration: f.duration } : {}),
          ...(f.chargesUsed !== undefined ? { chargesUsed: f.chargesUsed } : {}),
          ...(f.chargesMax !== undefined ? { chargesMax: f.chargesMax } : {}),
        };
        if (Object.keys(candidate).length > 0) {
          flaskStats = candidate;
        }
      } else if (charmTable) {
        const c = parseNumberMap(charmTable);
        const buffTable = extractBraceTable(charmTable, "buff");
        const buff = buffTable ? parseStringArrayFromLuaTable(buffTable) : undefined;
        const candidate: ItemFlaskStats = {
          ...(c.duration !== undefined ? { duration: c.duration } : {}),
          ...(c.chargesUsed !== undefined ? { chargesUsed: c.chargesUsed } : {}),
          ...(c.chargesMax !== undefined ? { chargesMax: c.chargesMax } : {}),
          ...(buff && buff.length > 0 ? { buff } : {}),
        };
        if (Object.keys(candidate).length > 0) {
          flaskStats = candidate;
        }
      }

      const defenceTypes = deriveDefenceTypes(defenceStats, subType);
      const zhName = CORE_ITEM_ZH_NAMES[name];

      records.push({
        hidden,
        entry: {
          id: `base-${toKebabSlug(name)}`,
          name,
          ...(zhName ? { zhName } : {}),
          rarity: "base",
          slot,
          category,
          ...(subType ? { subType } : {}),
          baseType: name,
          gameId,
          defenceTypes,
          reqLevel,
          reqStr,
          reqDex,
          reqInt,
          ...(quality !== undefined ? { quality } : {}),
          ...(socketLimit !== undefined ? { socketLimit } : {}),
          ...(spirit !== undefined ? { spirit } : {}),
          ...(charmLimit !== undefined ? { charmLimit } : {}),
          ...(weaponStats ? { weaponStats } : {}),
          ...(defenceStats ? { defenceStats } : {}),
          ...(flaskStats ? { flaskStats } : {}),
          implicitMods,
          explicitMods: [],
          ...(variants && variants.length > 0 ? { variants } : {}),
          tags: Array.from(tagsSet),
        },
      });
    }
  }

  return records;
}

function buildBaseLookupMap(records: readonly ParsedBaseEntryInternal[]): Map<string, ItemEntry> {
  const lookup = new Map<string, ItemEntry>();
  // First pass: register non-hidden bases so they take precedence on shared names
  for (const record of records) {
    if (record.hidden) continue;
    const key = record.entry.name.toLowerCase();
    if (!lookup.has(key)) {
      lookup.set(key, record.entry);
    }
  }
  // Second pass: register hidden bases so uniques on hidden bases resolve 100%
  for (const record of records) {
    const key = record.entry.name.toLowerCase();
    if (!lookup.has(key)) {
      lookup.set(key, record.entry);
    }
  }
  return lookup;
}

function normalizeBaseLookup(
  baseLookup: ReadonlyMap<string, ItemEntry> | readonly ItemEntry[]
): Map<string, ItemEntry> {
  const map = new Map<string, ItemEntry>();
  if (Array.isArray(baseLookup)) {
    for (const item of baseLookup) {
      const key = item.name.toLowerCase();
      if (!map.has(key)) {
        map.set(key, item);
      }
    }
    return map;
  }

  for (const [k, v] of (baseLookup as ReadonlyMap<string, ItemEntry>).entries()) {
    map.set(k.toLowerCase(), v);
    map.set(v.name.toLowerCase(), v);
  }
  return map;
}

function isUniqueMetadataLine(line: string): boolean {
  return UNIQUE_METADATA_PREFIXES.some((prefix) => line.startsWith(prefix));
}

function stripLeadingBraces(line: string): string {
  return line.replace(/^(?:\{[^}]*\})+/g, "").trim();
}

/**
 * Parse `PathOfBuildingCommunity/PathOfBuilding-PoE2` `src/Data/Bases/*.lua` files
 * into normalized `ItemEntry[]` records (excluding `hidden = true` by default).
 */
export function parsePobItemBasesLua(
  luaSources: string | readonly string[],
  options: ParsePobBasesOptions = {}
): ItemEntry[] {
  const sources = typeof luaSources === "string" ? [luaSources] : luaSources;
  const records = parseBaseEntriesInternal(sources);
  const usedIds = new Map<string, number>();
  const items: ItemEntry[] = [];

  for (const record of records) {
    if (!options.includeHidden && record.hidden) continue;
    const id = allocateUniqueId("base", record.entry.name, usedIds);
    items.push({
      ...record.entry,
      id,
    });
  }

  return items;
}

/**
 * Parse `PathOfBuildingCommunity/PathOfBuilding-PoE2` `src/Data/Uniques/*.lua` files
 * using a resolved Base item lookup map or array.
 */
export function parsePobUniquesLua(
  luaSources: string | readonly string[],
  baseLookup: ReadonlyMap<string, ItemEntry> | readonly ItemEntry[]
): ItemEntry[] {
  const sources = typeof luaSources === "string" ? [luaSources] : luaSources;
  const lookup = normalizeBaseLookup(baseLookup);
  const usedIds = new Map<string, number>();
  const uniques: ItemEntry[] = [];

  const blockRegex = /\[\[([\s\S]*?)\]\]/g;

  for (const rawSource of sources) {
    const source = stripLuaBlockComments(rawSource);
    let blockMatch: RegExpExecArray | null;
    blockRegex.lastIndex = 0;

    while ((blockMatch = blockRegex.exec(source)) !== null) {
      const rawBlock = blockMatch[1] ?? "";
      const lines = rawBlock
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      if (lines.length < 2) continue;

      const name = lines[0]!;
      const variantLabels: string[] = [];
      const versionLabels: string[] = [];
      let league: string | undefined;
      let dropSource: string | undefined;
      let limitedTo: number | undefined;
      let reqLevelOverride: number | undefined;
      let socketCountOverride: number | undefined;

      // Scan metadata headers across the block
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i]!;
        if (line.startsWith("Variant:")) {
          const label = line.slice("Variant:".length).trim();
          if (label) variantLabels.push(label);
        } else if (line.startsWith("Version:")) {
          const label = line.slice("Version:".length).trim();
          if (label) versionLabels.push(label);
        } else if (line.startsWith("League:")) {
          const val = line.slice("League:".length).trim();
          if (val) league = val;
        } else if (line.startsWith("Source:")) {
          const val = cleanSourceText(line.slice("Source:".length));
          if (val) dropSource = val;
        } else if (line.startsWith("Limited to:")) {
          const parsedLimit = Number.parseInt(line.slice("Limited to:".length).trim(), 10);
          if (Number.isFinite(parsedLimit) && parsedLimit >= 1) {
            limitedTo = parsedLimit;
          }
        } else if (line.startsWith("Requires Level")) {
          const lvlMatch = /^Requires Level\s+(\d+)/.exec(line);
          if (lvlMatch?.[1]) {
            reqLevelOverride = Number.parseInt(lvlMatch[1], 10);
          }
        } else if (line.startsWith("Sockets:")) {
          const socketTokens = line.slice("Sockets:".length).trim().split(/\s+/).filter(Boolean);
          if (socketTokens.length > 0) {
            socketCountOverride = socketTokens.length;
          }
        }
      }

      // Resolve base type (handling multiple `{variant:...}BaseName` lines by keeping the latest match)
      let resolvedBase: ItemEntry | undefined;
      const baseLineIndices = new Set<number>();

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i]!;
        if (isUniqueMetadataLine(line)) continue;

        const candidateName = stripLeadingBraces(line);
        const matchBase = lookup.get(candidateName.toLowerCase());
        if (matchBase) {
          resolvedBase = matchBase;
          baseLineIndices.add(i);
          continue;
        }

        if (resolvedBase) {
          break;
        }
      }

      if (!resolvedBase) {
        throw new Error(`Unable to resolve PoB2 base item for unique "${name}".`);
      }

      const implicitLineIdx = lines.findIndex((line) => /^Implicits:\s*\d+/i.test(line));
      let declaredImplicits = 0;
      if (implicitLineIdx >= 0) {
        const countMatch = /^Implicits:\s*(\d+)/i.exec(lines[implicitLineIdx]!);
        declaredImplicits = countMatch?.[1] ? Number.parseInt(countMatch[1], 10) : 0;
      }

      const modStartIdx =
        implicitLineIdx >= 0
          ? implicitLineIdx + 1
          : Math.max(2, ...Array.from(baseLineIndices).map((idx) => idx + 1));

      const tagsSet = new Set<string>(resolvedBase.tags);
      const implicitMods: string[] = [];
      const explicitMods: string[] = [];

      for (let i = modStartIdx; i < lines.length; i++) {
        if (baseLineIndices.has(i)) continue;
        const rawLine = lines[i]!;
        if (isUniqueMetadataLine(rawLine)) continue;

        // Also skip any stray extra base-type variant line appearing before Implicits
        const strippedCandidate = stripLeadingBraces(rawLine);
        if (
          implicitLineIdx < 0 &&
          /^\{variant:[^}]+\}/i.test(rawLine) &&
          lookup.has(strippedCandidate.toLowerCase())
        ) {
          continue;
        }

        const cleaned = cleanModLine(rawLine, {
          variantLabels,
          versionLabels,
          extractedTags: tagsSet,
        });
        if (!cleaned) continue;

        if (implicitLineIdx >= 0 && implicitMods.length < declaredImplicits) {
          implicitMods.push(cleaned);
        } else {
          explicitMods.push(cleaned);
        }
      }

      const hasNoAttributeReq = explicitMods.some((mod) =>
        mod.toLowerCase().includes("has no attribute requirements")
      );

      const combinedVariants = Array.from(new Set([...versionLabels, ...variantLabels]));
      const zhName = CORE_ITEM_ZH_NAMES[name];
      const id = allocateUniqueId("unique", name, usedIds);

      uniques.push({
        id,
        name,
        ...(zhName ? { zhName } : {}),
        rarity: "unique",
        slot: resolvedBase.slot,
        category: resolvedBase.category,
        ...(resolvedBase.subType ? { subType: resolvedBase.subType } : {}),
        baseType: resolvedBase.name,
        defenceTypes: [...resolvedBase.defenceTypes],
        reqLevel: reqLevelOverride !== undefined ? reqLevelOverride : resolvedBase.reqLevel,
        reqStr: hasNoAttributeReq ? 0 : resolvedBase.reqStr,
        reqDex: hasNoAttributeReq ? 0 : resolvedBase.reqDex,
        reqInt: hasNoAttributeReq ? 0 : resolvedBase.reqInt,
        ...(resolvedBase.quality !== undefined ? { quality: resolvedBase.quality } : {}),
        ...(socketCountOverride !== undefined
          ? { socketLimit: socketCountOverride }
          : resolvedBase.socketLimit !== undefined
            ? { socketLimit: resolvedBase.socketLimit }
            : {}),
        ...(resolvedBase.spirit !== undefined ? { spirit: resolvedBase.spirit } : {}),
        ...(resolvedBase.charmLimit !== undefined ? { charmLimit: resolvedBase.charmLimit } : {}),
        ...(resolvedBase.weaponStats ? { weaponStats: { ...resolvedBase.weaponStats } } : {}),
        ...(resolvedBase.defenceStats ? { defenceStats: { ...resolvedBase.defenceStats } } : {}),
        ...(resolvedBase.flaskStats ? { flaskStats: { ...resolvedBase.flaskStats } } : {}),
        implicitMods,
        explicitMods,
        ...(combinedVariants.length > 0 ? { variants: combinedVariants } : {}),
        ...(league ? { league } : {}),
        ...(dropSource ? { dropSource } : {}),
        ...(limitedTo !== undefined ? { limitedTo } : {}),
        tags: Array.from(tagsSet),
      });
    }
  }

  return uniques;
}

/**
 * Parse PoB2 Bases & Uniques Lua files into a verified, schema-validated `ItemCatalog`.
 */
export function parsePobItemsData(options: ParsePobItemsOptions): ItemCatalog {
  const allBaseRecords = parseBaseEntriesInternal(options.baseLuaSources);
  const baseLookup = buildBaseLookupMap(allBaseRecords);

  const usedBaseIds = new Map<string, number>();
  const baseItems: ItemEntry[] = [];
  for (const record of allBaseRecords) {
    if (record.hidden) continue;
    const id = allocateUniqueId("base", record.entry.name, usedBaseIds);
    baseItems.push({
      ...record.entry,
      id,
    });
  }

  const uniqueItems = parsePobUniquesLua(options.uniqueLuaSources, baseLookup);

  const slotOrder: Record<ItemSlot, number> = {
    weapon: 0,
    armour: 1,
    accessory: 2,
    flask: 3,
    jewel: 4,
  };

  const items = [...baseItems, ...uniqueItems].sort((a, b) => {
    if (a.rarity !== b.rarity) {
      return a.rarity === "unique" ? -1 : 1;
    }
    if (slotOrder[a.slot] !== slotOrder[b.slot]) {
      return slotOrder[a.slot] - slotOrder[b.slot];
    }
    return (
      compareStrings(a.category, b.category) ||
      a.reqLevel - b.reqLevel ||
      compareStrings(a.name, b.name) ||
      compareStrings(a.id, b.id)
    );
  });

  const commitNote = options.upstreamCommit
    ? `PathOfBuilding-PoE2 src/Data/Bases/*.lua & src/Data/Uniques/*.lua (commit ${options.upstreamCommit}), parsed ${baseItems.length} base items and ${uniqueItems.length} unique items.`
    : `PathOfBuilding-PoE2 src/Data/Bases/*.lua & src/Data/Uniques/*.lua, parsed ${baseItems.length} base items and ${uniqueItems.length} unique items.`;

  const catalog: ItemCatalog = {
    schemaVersion: ITEM_CATALOG_SCHEMA_VERSION,
    gameVersion: options.gameVersion,
    updatedAt: options.accessedAt,
    lastVerifiedAt: options.accessedAt,
    status: "verified",
    isSample: false,
    sources: [
      {
        name: "PathOfBuildingCommunity/PathOfBuilding-PoE2 (Bases & Uniques)",
        url: "https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2",
        license: "MIT (Code) / GGG Non-Commercial Reference (Game Data)",
        attribution:
          "Equipment base & unique item data extracted from PathOfBuildingCommunity/PathOfBuilding-PoE2; underlying Path of Exile 2 item data belongs to Grinding Gear Games.",
        accessedAt: options.accessedAt,
        note: commitNote,
      },
    ],
    items,
  };

  const validation = validateItemCatalog(catalog);
  if (!validation.ok) {
    const preview = validation.errors
      .slice(0, 5)
      .map((err) => `${err.code} @ ${err.path}: ${err.message}`)
      .join("; ");
    throw new Error(`Parsed item catalog failed schema validation: ${preview}`);
  }

  return validation.data;
}
