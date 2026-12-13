import { z } from "zod";
import {
  DEFAULT_POE2_COORDINATE_SCALE,
  PREFERRED_CLASS_INDEX_ORDER,
  buildOfficialPoe2Metadata,
  buildPoe2PassiveNodes,
  buildPoe2UndirectedEdges,
  compareNodeIds,
  toClassIdSlug,
  type ConvertOfficialPoe2Options,
  type Poe2SkillTreeExportRaw,
  type Poe2SkillTreeNodeRaw,
} from "./poe2-export-converter";
import {
  PassiveTreeGraphSchema,
  validatePassiveTreeGraph,
  type PassiveTreeGraph,
  type PassiveTreeValidationError,
} from "./schema";

export const ASCENDANCY_CATALOG_SCHEMA_VERSION = "1.0.0" as const;

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SEMVER_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/;

export const AscendancyEntrySchema = z.object({
  ascendancyId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  classId: z.string().trim().min(1),
  className: z.string().trim().min(1),
  startNodeId: z.string().trim().min(1),
  graph: PassiveTreeGraphSchema,
});

export const AscendancyCatalogSchema = z.object({
  schemaVersion: z.string().trim().regex(SEMVER_RE, "schemaVersion must be valid semver."),
  gameVersion: z.string().trim().min(1),
  updatedAt: z.string().trim().regex(ISO_DATE_RE, "updatedAt must use YYYY-MM-DD."),
  ascendancies: z.array(AscendancyEntrySchema).min(1),
});

export type AscendancyEntry = z.infer<typeof AscendancyEntrySchema>;
export type AscendancyCatalog = z.infer<typeof AscendancyCatalogSchema>;

export type AscendancyCatalogValidationResult =
  { ok: true; data: AscendancyCatalog } | { ok: false; errors: PassiveTreeValidationError[] };

/** Validate an official PoE2 ascendancy catalog JSON payload. */
export function validateAscendancyCatalog(input: unknown): AscendancyCatalogValidationResult {
  const parsed = AscendancyCatalogSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((issue) => ({
        code: "SCHEMA_VALIDATION_ERROR",
        path: issue.path.length > 0 ? issue.path.map(String).join(".") : "(root)",
        message: issue.message,
      })),
    };
  }

  const errors: PassiveTreeValidationError[] = [];
  const seenIds = new Set<string>();

  for (let i = 0; i < parsed.data.ascendancies.length; i++) {
    const entry = parsed.data.ascendancies[i]!;
    if (seenIds.has(entry.ascendancyId)) {
      errors.push({
        code: "DUPLICATE_CLASS_ID",
        path: `ascendancies[${i}].ascendancyId`,
        message: `Duplicate ascendancyId "${entry.ascendancyId}".`,
      });
    } else {
      seenIds.add(entry.ascendancyId);
    }

    const graphRes = validatePassiveTreeGraph(entry.graph);
    if (!graphRes.ok) {
      for (const err of graphRes.errors) {
        errors.push({
          code: err.code,
          path: `ascendancies[${i}].graph.${err.path}`,
          message: err.message,
        });
      }
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, data: parsed.data };
}

/**
 * Convert named official ascendancies (`grindinggear/poe2-skilltree-export` `data.json`)
 * into validated per-ascendancy `PassiveTreeGraph` subtrees.
 */
export function convertOfficialPoe2Ascendancies(
  raw: Poe2SkillTreeExportRaw,
  options: ConvertOfficialPoe2Options
): AscendancyCatalog {
  const scale = options.coordinateScale ?? DEFAULT_POE2_COORDINATE_SCALE;
  if (!Number.isFinite(scale) || scale <= 0) {
    throw new Error(`Invalid coordinateScale: ${String(scale)}`);
  }

  const nodesByAscId = new Map<string, Array<[string, Poe2SkillTreeNodeRaw]>>();
  for (const [nodeId, rawNode] of Object.entries(raw.nodes ?? {})) {
    if (
      !rawNode.ascendancyId ||
      rawNode.isMastery ||
      typeof rawNode.x !== "number" ||
      !Number.isFinite(rawNode.x) ||
      typeof rawNode.y !== "number" ||
      !Number.isFinite(rawNode.y)
    ) {
      continue;
    }
    const list = nodesByAscId.get(rawNode.ascendancyId) ?? [];
    list.push([nodeId, rawNode]);
    nodesByAscId.set(rawNode.ascendancyId, list);
  }

  const classes = raw.classes ?? [];
  const orderedIndices: number[] = [];
  const seenClassIndices = new Set<number>();
  for (const idx of PREFERRED_CLASS_INDEX_ORDER) {
    if (idx >= 0 && idx < classes.length) {
      orderedIndices.push(idx);
      seenClassIndices.add(idx);
    }
  }
  for (let idx = 0; idx < classes.length; idx++) {
    if (!seenClassIndices.has(idx)) {
      orderedIndices.push(idx);
      seenClassIndices.add(idx);
    }
  }

  const ascendancies: AscendancyEntry[] = [];
  const seenAscIds = new Set<string>();

  for (const idx of orderedIndices) {
    const cls = classes[idx];
    const className = cls?.name?.trim();
    if (!className) continue;
    const classId = toClassIdSlug(className);

    for (const rawAsc of cls.ascendancies ?? []) {
      const ascId = rawAsc.id?.trim();
      const ascName = rawAsc.name?.trim();
      if (!ascId || !ascName || seenAscIds.has(ascId)) {
        continue;
      }

      const ascEntries = nodesByAscId.get(ascId);
      if (!ascEntries || ascEntries.length === 0) {
        continue;
      }

      ascEntries.sort(([a], [b]) => compareNodeIds(a, b));
      const startEntry = ascEntries.find(([, n]) => Boolean(n.isAscendancyStart));
      if (!startEntry) {
        continue;
      }

      const startNodeId = startEntry[0];
      const includedIds = new Set(ascEntries.map(([id]) => id));
      const ascSlug = toClassIdSlug(ascName);
      const primaryClassMap = new Map<string, string>([[startNodeId, ascSlug]]);

      const nodes = buildPoe2PassiveNodes(ascEntries, scale, primaryClassMap);
      const edges = buildPoe2UndirectedEdges(ascEntries, includedIds, {
        groups: raw.groups,
        scale,
      });
      const metadata = buildOfficialPoe2Metadata(
        options,
        `ascendancy subtree ${ascId} (${ascName}, class=${className})`
      );

      const graph: PassiveTreeGraph = {
        metadata,
        classStarts: [
          {
            classId: ascSlug,
            name: `${className} · ${ascName}`,
            startNodeId,
          },
        ],
        nodes,
        edges,
      };

      const graphCheck = validatePassiveTreeGraph(graph);
      if (!graphCheck.ok) {
        const preview = graphCheck.errors
          .slice(0, 3)
          .map((e) => `${e.code} @ ${e.path}: ${e.message}`)
          .join("; ");
        throw new Error(`Ascendancy ${ascId} failed graph validation: ${preview}`);
      }

      seenAscIds.add(ascId);
      ascendancies.push({
        ascendancyId: ascId,
        name: ascName,
        classId,
        className,
        startNodeId,
        graph: graphCheck.data,
      });
    }
  }

  const catalog: AscendancyCatalog = {
    schemaVersion: ASCENDANCY_CATALOG_SCHEMA_VERSION,
    gameVersion: options.gameVersion,
    updatedAt: options.accessedAt,
    ascendancies,
  };

  const catalogCheck = validateAscendancyCatalog(catalog);
  if (!catalogCheck.ok) {
    const preview = catalogCheck.errors
      .slice(0, 3)
      .map((e) => `${e.code} @ ${e.path}: ${e.message}`)
      .join("; ");
    throw new Error(`Converted ascendancy catalog failed validation: ${preview}`);
  }

  return catalogCheck.data;
}
