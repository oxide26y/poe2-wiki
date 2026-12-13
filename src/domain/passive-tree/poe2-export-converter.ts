import {
  PASSIVE_TREE_SCHEMA_VERSION,
  validatePassiveTreeGraph,
  type ClassStart,
  type PassiveEdge,
  type PassiveNode,
  type PassiveNodeAttribute,
  type PassiveNodeKind,
  type PassiveTreeGraph,
  type PassiveTreeMetadata,
} from "./schema";

export interface Poe2SkillTreeNodeRaw {
  id?: string;
  skill?: number;
  name?: string;
  icon?: string;
  stats?: string[];
  flavourText?: string[];
  classStartIndex?: number[];
  ascendancyId?: string;
  ascendancyName?: string;
  isAscendancyStart?: boolean;
  isNotable?: boolean;
  isKeystone?: boolean;
  isMastery?: boolean;
  isJewelSocket?: boolean;
  isBlighted?: boolean;
  isAttribute?: boolean;
  isMultipleChoice?: boolean;
  x?: number;
  y?: number;
  out?: Array<string | number>;
  in?: Array<string | number>;
}

export interface Poe2SkillTreeAscendancyRaw {
  id?: string;
  name?: string | null;
  flavourText?: string | null;
}

export interface Poe2SkillTreeClassRaw {
  name?: string;
  base_str?: number;
  base_dex?: number;
  base_int?: number;
  ascendancies?: Poe2SkillTreeAscendancyRaw[];
}

export interface Poe2SkillTreeExportRaw {
  tree?: string;
  classes?: Poe2SkillTreeClassRaw[];
  nodes: Record<string, Poe2SkillTreeNodeRaw>;
}

export interface ConvertOfficialPoe2Options {
  gameVersion: string;
  accessedAt: string;
  upstreamCommit?: string;
  dataRevision?: number;
  coordinateScale?: number;
}

export const DEFAULT_POE2_COORDINATE_SCALE = 0.1;
export const PREFERRED_CLASS_INDEX_ORDER = [6, 1, 7, 2, 8, 9, 10, 11, 0, 3, 4, 5];

/** Strip official PoE2 bracket markup (`[Key|Display]` or `[Word]`) into plain text. */
export function formatPoe2Markup(raw: string): string {
  return raw
    .replace(/\[([^\]|]+)\|([^\]]+)\]/g, "$2")
    .replace(/\[([^\]]+)\]/g, "$1")
    .trim();
}

function toAttributeKey(template: string): string {
  const normalized = template
    .toLowerCase()
    .replace(/#%/g, "pct")
    .replace(/%/g, "pct")
    .replace(/#/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .replace(/_+/g, "_");

  if (!normalized) {
    return "stat_effect";
  }
  return normalized.slice(0, 64);
}

/** Extract numeric node attributes from PoE2 raw `stats` strings. */
export function extractPoe2Attributes(stats: readonly string[]): PassiveNodeAttribute[] {
  const byKey = new Map<string, PassiveNodeAttribute>();

  for (const entry of stats) {
    for (const rawLine of entry.split("\n")) {
      const cleanLine = formatPoe2Markup(rawLine);
      if (!cleanLine) {
        continue;
      }
      const match = cleanLine.match(/([+-]?\d+(?:\.\d+)?)(%)?/);
      if (!match) {
        continue;
      }
      const numericValue = Number(match[1]);
      if (!Number.isFinite(numericValue)) {
        continue;
      }

      const template = cleanLine.replace(/([+-]?\d+(?:\.\d+)?)(%)?/g, "#$2");
      const key = toAttributeKey(template);
      const unit = match[2] === "%" ? "%" : undefined;

      const existing = byKey.get(key);
      if (existing) {
        existing.value = Math.round((existing.value + numericValue) * 1000) / 1000;
      } else {
        byKey.set(key, {
          key,
          label: template,
          value: numericValue,
          ...(unit ? { unit } : {}),
        });
      }
    }
  }

  return Array.from(byKey.values());
}

function buildDescription(rawNode: Poe2SkillTreeNodeRaw): string | undefined {
  const lines: string[] = [];
  for (const entry of rawNode.stats ?? []) {
    for (const part of entry.split("\n")) {
      const clean = formatPoe2Markup(part);
      if (clean) {
        lines.push(clean);
      }
    }
  }
  if (lines.length === 0 && rawNode.flavourText && rawNode.flavourText.length > 0) {
    for (const entry of rawNode.flavourText) {
      const clean = formatPoe2Markup(entry).replace(/\s+/g, " ");
      if (clean) {
        lines.push(clean);
      }
    }
  }
  return lines.length > 0 ? lines.join(" | ") : undefined;
}

function resolveNodeKind(rawNode: Poe2SkillTreeNodeRaw): PassiveNodeKind {
  if (
    rawNode.isAscendancyStart ||
    (rawNode.classStartIndex && rawNode.classStartIndex.length > 0)
  ) {
    return "class_start";
  }
  if (rawNode.isKeystone) {
    return "keystone";
  }
  if (rawNode.isNotable) {
    return "notable";
  }
  if (rawNode.isJewelSocket) {
    return "jewel_socket";
  }
  return "small";
}

function roundCoord(value: number, scale: number): number {
  return Math.round(value * scale * 100) / 100;
}

export function toClassIdSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function compareNodeIds(a: string, b: string): number {
  const numA = Number(a);
  const numB = Number(b);
  if (Number.isInteger(numA) && Number.isInteger(numB)) {
    return numA - numB;
  }
  return a.localeCompare(b);
}

/** Build validated `PassiveNode[]` from filtered upstream node entries. */
export function buildPoe2PassiveNodes(
  includedEntries: ReadonlyArray<[string, Poe2SkillTreeNodeRaw]>,
  scale: number,
  primaryClassByStartNode?: ReadonlyMap<string, string>
): PassiveNode[] {
  return includedEntries.map(([nodeId, rawNode]) => {
    const kind = resolveNodeKind(rawNode);
    const cleanName = formatPoe2Markup(rawNode.name ?? "") || `Node ${nodeId}`;
    const attributes = extractPoe2Attributes(rawNode.stats ?? []);
    const description = buildDescription(rawNode);
    const tags: string[] = [];
    if (rawNode.id && rawNode.id.trim()) {
      tags.push(rawNode.id.trim());
    }
    if (rawNode.isBlighted) {
      tags.push("anoint-only");
    }
    if (rawNode.isAttribute) {
      tags.push("attribute-choice");
    }

    const mappedClassId = primaryClassByStartNode?.get(nodeId);
    return {
      id: nodeId,
      name: cleanName,
      kind,
      position: {
        x: roundCoord(rawNode.x as number, scale),
        y: roundCoord(rawNode.y as number, scale),
      },
      cost: kind === "class_start" ? 0 : 1,
      attributes,
      tags,
      ...(mappedClassId ? { classId: mappedClassId } : {}),
      ...(description ? { description } : {}),
    };
  });
}

/** Build deterministic deduplicated undirected edges restricted to `includedIds`. */
export function buildPoe2UndirectedEdges(
  includedEntries: ReadonlyArray<[string, Poe2SkillTreeNodeRaw]>,
  includedIds: ReadonlySet<string>
): PassiveEdge[] {
  const edgeKeys = new Set<string>();
  const edges: PassiveEdge[] = [];

  for (const [nodeId, rawNode] of includedEntries) {
    const neighbors = [...(rawNode.out ?? []), ...(rawNode.in ?? [])];
    for (const rawNeighbor of neighbors) {
      const neighborId = String(rawNeighbor);
      if (neighborId === nodeId || !includedIds.has(neighborId)) {
        continue;
      }
      const [from, to] =
        compareNodeIds(nodeId, neighborId) <= 0 ? [nodeId, neighborId] : [neighborId, nodeId];
      const pairKey = `${from}\0${to}`;
      if (edgeKeys.has(pairKey)) {
        continue;
      }
      edgeKeys.add(pairKey);
      edges.push({
        from,
        to,
        bidirectional: true,
        weight: 1,
      });
    }
  }

  edges.sort((a, b) => compareNodeIds(a.from, b.from) || compareNodeIds(a.to, b.to));
  return edges;
}

/** Build verified official GGG attribution metadata for PoE2 exports. */
export function buildOfficialPoe2Metadata(
  options: ConvertOfficialPoe2Options,
  scopeDescription: string
): PassiveTreeMetadata {
  const scale = options.coordinateScale ?? DEFAULT_POE2_COORDINATE_SCALE;
  const commitNote = options.upstreamCommit
    ? `Tag ${options.gameVersion} (commit ${options.upstreamCommit}), ${scopeDescription}; scale=${scale}.`
    : `Tag ${options.gameVersion} ${scopeDescription}; scale=${scale}.`;

  return {
    schemaVersion: PASSIVE_TREE_SCHEMA_VERSION,
    gameVersion: options.gameVersion,
    dataRevision: options.dataRevision ?? 1,
    updatedAt: options.accessedAt,
    lastVerifiedAt: options.accessedAt,
    status: "verified",
    isSample: false,
    sources: [
      {
        name: "Grinding Gear Games Official PoE2 Skill Tree Export",
        url: "https://github.com/grindinggear/poe2-skilltree-export",
        license: "Grinding Gear Games Official Export (Non-Commercial Reference)",
        attribution:
          "Path of Exile 2 official passive skill tree export by Grinding Gear Games (used non-commercially with attribution).",
        accessedAt: options.accessedAt,
        note: commitNote,
      },
    ],
    disclaimer:
      "非商业粉丝工具参考数据；Path of Exile 2 天赋树原始数据归 Grinding Gear Games 所有。",
  };
}

/**
 * Convert an official `grindinggear/poe2-skilltree-export` `data.json` payload
 * into the repository's validated `PassiveTreeGraph` schema (main passive tree).
 */
export function convertOfficialPoe2SkillTree(
  raw: Poe2SkillTreeExportRaw,
  options: ConvertOfficialPoe2Options
): PassiveTreeGraph {
  const scale = options.coordinateScale ?? DEFAULT_POE2_COORDINATE_SCALE;
  if (!Number.isFinite(scale) || scale <= 0) {
    throw new Error(`Invalid coordinateScale: ${String(scale)}`);
  }

  const classStartNodeByIndex = new Map<number, string>();
  const includedEntries: Array<[string, Poe2SkillTreeNodeRaw]> = [];

  for (const [nodeId, rawNode] of Object.entries(raw.nodes ?? {})) {
    if (
      typeof rawNode.x !== "number" ||
      !Number.isFinite(rawNode.x) ||
      typeof rawNode.y !== "number" ||
      !Number.isFinite(rawNode.y) ||
      rawNode.ascendancyId ||
      rawNode.isMastery
    ) {
      continue;
    }

    includedEntries.push([nodeId, rawNode]);
    for (const idx of rawNode.classStartIndex ?? []) {
      if (!classStartNodeByIndex.has(idx)) {
        classStartNodeByIndex.set(idx, nodeId);
      }
    }
  }

  includedEntries.sort(([idA], [idB]) => compareNodeIds(idA, idB));
  const includedIds = new Set(includedEntries.map(([id]) => id));

  const classes = raw.classes ?? [];
  const orderedIndices: number[] = [];
  const seenClassIndices = new Set<number>();
  for (const idx of PREFERRED_CLASS_INDEX_ORDER) {
    if (idx >= 0 && idx < classes.length && classStartNodeByIndex.has(idx)) {
      orderedIndices.push(idx);
      seenClassIndices.add(idx);
    }
  }
  for (let idx = 0; idx < classes.length; idx++) {
    if (!seenClassIndices.has(idx) && classStartNodeByIndex.has(idx)) {
      orderedIndices.push(idx);
      seenClassIndices.add(idx);
    }
  }

  const classStarts: ClassStart[] = [];
  const seenClassIds = new Set<string>();
  const primaryClassByStartNode = new Map<string, string>();

  for (const idx of orderedIndices) {
    const startNodeId = classStartNodeByIndex.get(idx);
    const rawName = classes[idx]?.name?.trim();
    if (!startNodeId || !rawName) {
      continue;
    }
    const classId = toClassIdSlug(rawName);
    if (!classId || seenClassIds.has(classId)) {
      continue;
    }
    seenClassIds.add(classId);
    classStarts.push({
      classId,
      name: rawName,
      startNodeId,
    });
    if (!primaryClassByStartNode.has(startNodeId)) {
      primaryClassByStartNode.set(startNodeId, classId);
    }
  }

  const nodes = buildPoe2PassiveNodes(includedEntries, scale, primaryClassByStartNode);
  const edges = buildPoe2UndirectedEdges(includedEntries, includedIds);
  const metadata = buildOfficialPoe2Metadata(
    options,
    "main passive tree excluding ascendancy and mastery nodes"
  );

  const graph: PassiveTreeGraph = {
    metadata,
    classStarts,
    nodes,
    edges,
  };

  const validation = validatePassiveTreeGraph(graph);
  if (!validation.ok) {
    const preview = validation.errors
      .slice(0, 5)
      .map((err) => `${err.code} @ ${err.path}: ${err.message}`)
      .join("; ");
    throw new Error(`Converted official PoE2 graph failed schema validation: ${preview}`);
  }

  return validation.data;
}
