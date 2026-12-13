import { z } from "zod";
import { SourceRefSchema } from "../passive-tree/schema";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SEMVER_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/;

export const CLASS_CATALOG_SCHEMA_VERSION = "1.0.0" as const;

export const PrimaryAttributeSchema = z.enum(["STR", "DEX", "INT"]);
export type PrimaryAttribute = z.infer<typeof PrimaryAttributeSchema>;

export const NotablePreviewSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1),
  description: z.string().trim().min(1).optional(),
});

export const ClassAscendancySummarySchema = z.object({
  ascendancyId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  zhName: z.string().trim().min(1),
  flavourText: z.string().trim().min(1).optional(),
  startNodeId: z.string().trim().min(1),
  nodeCount: z.number().int().min(1),
  notableCount: z.number().int().min(0),
  notablePreview: z.array(NotablePreviewSchema),
});

export const ClassProfileSchema = z.object({
  classId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  zhName: z.string().trim().min(1),
  startNodeId: z.string().trim().min(1),
  baseStr: z.number().int().min(0),
  baseDex: z.number().int().min(0),
  baseInt: z.number().int().min(0),
  primaryAttributes: z.array(PrimaryAttributeSchema).min(1),
  ascendancies: z.array(ClassAscendancySummarySchema),
});

export const ClassCatalogSchema = z.object({
  schemaVersion: z.string().trim().regex(SEMVER_RE),
  gameVersion: z.string().trim().min(1),
  updatedAt: z.string().trim().regex(ISO_DATE_RE),
  sources: z.array(SourceRefSchema).min(1),
  classes: z.array(ClassProfileSchema).min(1),
});

export type NotablePreview = z.infer<typeof NotablePreviewSchema>;
export type ClassAscendancySummary = z.infer<typeof ClassAscendancySummarySchema>;
export type ClassProfile = z.infer<typeof ClassProfileSchema>;
export type ClassCatalog = z.infer<typeof ClassCatalogSchema>;

export interface ClassValidationError {
  code: "SCHEMA_VALIDATION_ERROR" | "DUPLICATE_CLASS_ID";
  path: string;
  message: string;
}

export type ClassCatalogValidationResult =
  { ok: true; data: ClassCatalog } | { ok: false; errors: ClassValidationError[] };

/** Validate a PoE2 class & ascendancy catalog JSON payload. */
export function validateClassCatalog(input: unknown): ClassCatalogValidationResult {
  const parsed = ClassCatalogSchema.safeParse(input);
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

  const seenClassIds = new Set<string>();
  const dupErrors: ClassValidationError[] = [];
  for (let i = 0; i < parsed.data.classes.length; i++) {
    const cls = parsed.data.classes[i]!;
    if (seenClassIds.has(cls.classId)) {
      dupErrors.push({
        code: "DUPLICATE_CLASS_ID",
        path: `classes[${i}].classId`,
        message: `Duplicate classId "${cls.classId}".`,
      });
    } else {
      seenClassIds.add(cls.classId);
    }
  }

  if (dupErrors.length > 0) {
    return { ok: false, errors: dupErrors };
  }

  return { ok: true, data: parsed.data };
}
