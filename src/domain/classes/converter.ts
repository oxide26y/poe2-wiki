import { convertOfficialPoe2Ascendancies } from "../passive-tree/ascendancy";
import {
  PREFERRED_CLASS_INDEX_ORDER,
  buildOfficialPoe2Metadata,
  formatPoe2Markup,
  toClassIdSlug,
  type ConvertOfficialPoe2Options,
  type Poe2SkillTreeExportRaw,
} from "../passive-tree/poe2-export-converter";
import {
  CLASS_CATALOG_SCHEMA_VERSION,
  validateClassCatalog,
  type ClassAscendancySummary,
  type ClassCatalog,
  type ClassProfile,
  type PrimaryAttribute,
} from "./schema";

const CLASS_ZH_NAMES: Record<string, string> = {
  warrior: "战士",
  witch: "女巫",
  sorceress: "女术士",
  ranger: "游侠",
  huntress: "女猎手",
  mercenary: "佣兵",
  monk: "武僧",
  druid: "德鲁伊",
  marauder: "野蛮人",
  duelist: "决斗者",
  shadow: "暗影",
  templar: "圣堂武僧",
};

const ASCENDANCY_ZH_NAMES: Record<string, string> = {
  Warrior1: "泰坦",
  Warrior2: "战争使者",
  Warrior3: "奇塔弗铁匠",
  Witch1: "狱火师",
  Witch2: "血法师",
  Witch3: "巫妖",
  Sorceress1: "风暴编织者",
  Sorceress2: "时空法师",
  Sorceress3: "瓦拉什塔门徒",
  Ranger1: "锐眼",
  Ranger3: "追猎者",
  Huntress1: "亚马逊",
  Huntress2: "灵行者",
  Huntress3: "仪式师",
  Mercenary1: "战术家",
  Mercenary2: "猎巫人",
  Mercenary3: "宝石军团",
  Monk1: "武道家",
  Monk2: "祈求者",
  Monk3: "夏乌拉侍僧",
  Druid1: "先知",
  Druid2: "萨满",
  Duelist1: "武器大师",
  Duelist2: "骑士",
  Shadow1: "刺客",
  Shadow2: "潜行者",
};

function resolvePrimaryAttributes(str: number, dex: number, int: number): PrimaryAttribute[] {
  const maxVal = Math.max(str, dex, int);
  const primaries: PrimaryAttribute[] = [];
  if (str === maxVal) primaries.push("STR");
  if (dex === maxVal) primaries.push("DEX");
  if (int === maxVal) primaries.push("INT");
  return primaries.length > 0 ? primaries : ["STR"];
}

/**
 * Convert official `grindinggear/poe2-skilltree-export` `data.json` into the
 * validated `ClassCatalog` containing all 12 classes and their named ascendancies.
 */
export function convertOfficialPoe2Classes(
  raw: Poe2SkillTreeExportRaw,
  options: ConvertOfficialPoe2Options
): ClassCatalog {
  const ascCatalog = convertOfficialPoe2Ascendancies(raw, options);
  const ascEntryById = new Map(ascCatalog.ascendancies.map((entry) => [entry.ascendancyId, entry]));

  const classStartByIndex = new Map<number, string>();
  for (const [nodeId, node] of Object.entries(raw.nodes ?? {})) {
    for (const idx of node.classStartIndex ?? []) {
      if (!classStartByIndex.has(idx)) {
        classStartByIndex.set(idx, nodeId);
      }
    }
  }

  const classes = raw.classes ?? [];
  const orderedIndices: number[] = [];
  const seenIndices = new Set<number>();
  for (const idx of PREFERRED_CLASS_INDEX_ORDER) {
    if (idx >= 0 && idx < classes.length) {
      orderedIndices.push(idx);
      seenIndices.add(idx);
    }
  }
  for (let idx = 0; idx < classes.length; idx++) {
    if (!seenIndices.has(idx)) {
      orderedIndices.push(idx);
      seenIndices.add(idx);
    }
  }

  const profiles: ClassProfile[] = [];
  for (const idx of orderedIndices) {
    const rawClass = classes[idx];
    const name = rawClass?.name?.trim();
    const startNodeId = classStartByIndex.get(idx);
    if (!name || !startNodeId) continue;

    const classId = toClassIdSlug(name);
    const baseStr = Math.max(0, Math.round(rawClass.base_str ?? 0));
    const baseDex = Math.max(0, Math.round(rawClass.base_dex ?? 0));
    const baseInt = Math.max(0, Math.round(rawClass.base_int ?? 0));
    const flavourByAscId = new Map<string, string>();
    for (const rawAsc of rawClass.ascendancies ?? []) {
      if (rawAsc.id && rawAsc.flavourText) {
        const cleaned = formatPoe2Markup(rawAsc.flavourText).replace(/\s+/g, " ").trim();
        if (cleaned) {
          flavourByAscId.set(rawAsc.id, cleaned);
        }
      }
    }

    const ascendancies: ClassAscendancySummary[] = [];
    for (const rawAsc of rawClass.ascendancies ?? []) {
      const ascId = rawAsc.id?.trim();
      if (!ascId) continue;
      const ascEntry = ascEntryById.get(ascId);
      if (!ascEntry) continue;

      const notables = ascEntry.graph.nodes.filter((n) => n.kind === "notable");
      const flavourText = flavourByAscId.get(ascId);

      ascendancies.push({
        ascendancyId: ascEntry.ascendancyId,
        name: ascEntry.name,
        zhName: ASCENDANCY_ZH_NAMES[ascEntry.ascendancyId] ?? ascEntry.name,
        ...(flavourText ? { flavourText } : {}),
        startNodeId: ascEntry.startNodeId,
        nodeCount: ascEntry.graph.nodes.length,
        notableCount: notables.length,
        notablePreview: notables.slice(0, 6).map((n) => ({
          id: n.id,
          name: n.name,
          ...(n.description ? { description: n.description } : {}),
        })),
      });
    }

    profiles.push({
      classId,
      name,
      zhName: CLASS_ZH_NAMES[classId] ?? name,
      startNodeId,
      baseStr,
      baseDex,
      baseInt,
      primaryAttributes: resolvePrimaryAttributes(baseStr, baseDex, baseInt),
      ascendancies,
    });
  }

  const metadata = buildOfficialPoe2Metadata(
    options,
    "12 official classes base attributes & 26 named ascendancy profiles"
  );

  const result = validateClassCatalog({
    schemaVersion: CLASS_CATALOG_SCHEMA_VERSION,
    gameVersion: options.gameVersion,
    updatedAt: options.accessedAt,
    sources: metadata.sources,
    classes: profiles,
  });

  if (!result.ok) {
    const preview = result.errors
      .slice(0, 3)
      .map((e) => `${e.code} @ ${e.path}: ${e.message}`)
      .join("; ");
    throw new Error(`Converted class catalog failed validation: ${preview}`);
  }

  return result.data;
}
