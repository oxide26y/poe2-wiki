import { z } from "zod";
import { SourceRefSchema } from "../passive-tree/schema";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SEMVER_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/;

export const SKILL_CATALOG_SCHEMA_VERSION = "1.0.0" as const;

export const SkillGemCategorySchema = z.enum(["active", "support"]);
export type SkillGemCategory = z.infer<typeof SkillGemCategorySchema>;

export const SkillGemAttributeSchema = z.enum(["STR", "DEX", "INT", "NONE"]);
export type SkillGemAttribute = z.infer<typeof SkillGemAttributeSchema>;

export const SkillGemEntrySchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1),
  zhName: z.string().trim().min(1).optional(),
  baseTypeName: z.string().trim().min(1).optional(),
  gameId: z.string().trim().min(1),
  variantId: z.string().trim().min(1),
  grantedEffectId: z.string().trim().min(1),
  category: SkillGemCategorySchema,
  gemType: z.string().trim().min(1),
  gemFamily: z.string().trim().min(1).optional(),
  tagString: z.string().trim(),
  tags: z.array(z.string().trim().min(1)),
  primaryAttribute: SkillGemAttributeSchema,
  reqStr: z.number().int().min(0),
  reqDex: z.number().int().min(0),
  reqInt: z.number().int().min(0),
  tier: z.number().int().min(0),
  naturalMaxLevel: z.number().int().min(1),
  weaponRequirements: z.string().trim().min(1).optional(),
  description: z.string().trim().min(1).optional(),
  castTime: z.number().finite().positive().optional(),
  critChance: z.number().finite().min(0).optional(),
  cooldown: z.number().finite().positive().optional(),
  costManaRange: z.string().trim().min(1).optional(),
  spiritReservation: z.number().int().min(0).optional(),
  manaMultiplier: z.number().finite().optional(),
});

export const SkillCatalogSchema = z.object({
  schemaVersion: z.string().trim().regex(SEMVER_RE),
  gameVersion: z.string().trim().min(1),
  updatedAt: z.string().trim().regex(ISO_DATE_RE),
  sources: z.array(SourceRefSchema).min(1),
  gems: z.array(SkillGemEntrySchema).min(1),
});

export type SkillGemEntry = z.infer<typeof SkillGemEntrySchema>;
export type SkillCatalog = z.infer<typeof SkillCatalogSchema>;

export interface SkillValidationError {
  code: "SCHEMA_VALIDATION_ERROR" | "DUPLICATE_SKILL_ID";
  path: string;
  message: string;
}

export type SkillCatalogValidationResult =
  { ok: true; data: SkillCatalog } | { ok: false; errors: SkillValidationError[] };

/** Validate a PoE2 skills & support gems catalog JSON payload. */
export function validateSkillCatalog(input: unknown): SkillCatalogValidationResult {
  const parsed = SkillCatalogSchema.safeParse(input);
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

  const seenIds = new Set<string>();
  const dupErrors: SkillValidationError[] = [];
  for (let i = 0; i < parsed.data.gems.length; i++) {
    const gem = parsed.data.gems[i]!;
    if (seenIds.has(gem.id)) {
      dupErrors.push({
        code: "DUPLICATE_SKILL_ID",
        path: `gems[${i}].id`,
        message: `Duplicate skill gem id "${gem.id}".`,
      });
    } else {
      seenIds.add(gem.id);
    }
  }

  if (dupErrors.length > 0) {
    return { ok: false, errors: dupErrors };
  }

  return { ok: true, data: parsed.data };
}
