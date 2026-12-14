import { z } from "zod";
import { SourceRefSchema } from "../passive-tree/schema";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SEMVER_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/;
const KEBAB_ID_RE = /^[a-z0-9-]+$/;

export const ITEM_CATALOG_SCHEMA_VERSION = "1.0.0" as const;
export const SUPPORTED_ITEM_SCHEMA_MAJOR = 1 as const;

export const ItemRaritySchema = z.enum(["base", "unique"]);
export type ItemRarity = z.infer<typeof ItemRaritySchema>;

export const ItemSlotSchema = z.enum(["weapon", "armour", "accessory", "flask", "jewel"]);
export type ItemSlot = z.infer<typeof ItemSlotSchema>;

export const DefenceTypeSchema = z.enum(["armour", "evasion", "energy_shield", "ward"]);
export type DefenceType = z.infer<typeof DefenceTypeSchema>;

export const ItemAttributeFlagSchema = z.enum(["STR", "DEX", "INT", "NONE"]);
export type ItemAttributeFlag = z.infer<typeof ItemAttributeFlagSchema>;

export const ItemWeaponStatsSchema = z.object({
  physicalMin: z.number().finite().min(0).optional(),
  physicalMax: z.number().finite().min(0).optional(),
  fireMin: z.number().finite().min(0).optional(),
  fireMax: z.number().finite().min(0).optional(),
  coldMin: z.number().finite().min(0).optional(),
  coldMax: z.number().finite().min(0).optional(),
  lightningMin: z.number().finite().min(0).optional(),
  lightningMax: z.number().finite().min(0).optional(),
  chaosMin: z.number().finite().min(0).optional(),
  chaosMax: z.number().finite().min(0).optional(),
  critChance: z.number().finite().min(0).optional(),
  attackRate: z.number().finite().positive().optional(),
  range: z.number().finite().min(0).optional(),
  reloadTime: z.number().finite().min(0).optional(),
});
export type ItemWeaponStats = z.infer<typeof ItemWeaponStatsSchema>;

export const ItemDefenceStatsSchema = z.object({
  armour: z.number().finite().min(0).optional(),
  evasion: z.number().finite().min(0).optional(),
  energyShield: z.number().finite().min(0).optional(),
  ward: z.number().finite().min(0).optional(),
  blockChance: z.number().finite().min(0).optional(),
  movementPenalty: z.number().finite().min(0).optional(),
});
export type ItemDefenceStats = z.infer<typeof ItemDefenceStatsSchema>;

export const ItemFlaskStatsSchema = z.object({
  life: z.number().finite().min(0).optional(),
  mana: z.number().finite().min(0).optional(),
  duration: z.number().finite().min(0).optional(),
  chargesUsed: z.number().finite().min(0).optional(),
  chargesMax: z.number().finite().min(0).optional(),
  buff: z.array(z.string().trim().min(1)).optional(),
});
export type ItemFlaskStats = z.infer<typeof ItemFlaskStatsSchema>;

export const ItemEntrySchema = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .regex(KEBAB_ID_RE, "Item id must be lowercase kebab-case (/^[a-z0-9-]+$/)."),
  name: z.string().trim().min(1),
  zhName: z.string().trim().min(1).optional(),
  rarity: ItemRaritySchema,
  slot: ItemSlotSchema,
  category: z.string().trim().min(1),
  subType: z.string().trim().min(1).optional(),
  baseType: z.string().trim().min(1),
  gameId: z.string().trim().min(1).optional(),
  defenceTypes: z.array(DefenceTypeSchema),
  reqLevel: z.number().int().min(0),
  reqStr: z.number().int().min(0),
  reqDex: z.number().int().min(0),
  reqInt: z.number().int().min(0),
  quality: z.number().int().min(0).optional(),
  socketLimit: z.number().int().min(0).optional(),
  spirit: z.number().int().min(0).optional(),
  charmLimit: z.number().int().min(0).optional(),
  weaponStats: ItemWeaponStatsSchema.optional(),
  defenceStats: ItemDefenceStatsSchema.optional(),
  flaskStats: ItemFlaskStatsSchema.optional(),
  implicitMods: z.array(z.string().trim().min(1)),
  explicitMods: z.array(z.string().trim().min(1)),
  variants: z.array(z.string().trim().min(1)).optional(),
  league: z.string().trim().min(1).optional(),
  dropSource: z.string().trim().min(1).optional(),
  limitedTo: z.number().int().min(1).optional(),
  tags: z.array(z.string().trim().min(1)),
});
export type ItemEntry = z.infer<typeof ItemEntrySchema>;

export type ItemValidationErrorCode =
  | "SCHEMA_VALIDATION_ERROR"
  | "INCOMPATIBLE_SCHEMA_VERSION"
  | "SAMPLE_FLAG_MISMATCH"
  | "UNVERIFIED_METADATA_INCOMPLETE"
  | "DUPLICATE_ITEM_ID";

export interface ItemValidationError {
  code: ItemValidationErrorCode;
  path: string;
  message: string;
}

function addItemDomainIssue(
  ctx: z.RefinementCtx,
  code: ItemValidationErrorCode,
  path: Array<string | number>,
  message: string
): void {
  ctx.addIssue({
    code: "custom",
    path,
    message,
    params: { errorCode: code },
  });
}

export const ItemCatalogSchema = z
  .object({
    schemaVersion: z.string().trim().regex(SEMVER_RE, "schemaVersion must be valid semver."),
    gameVersion: z.string().trim(),
    updatedAt: z.string().trim().regex(ISO_DATE_RE, "updatedAt must use YYYY-MM-DD."),
    lastVerifiedAt: z
      .string()
      .trim()
      .regex(ISO_DATE_RE, "lastVerifiedAt must use YYYY-MM-DD.")
      .optional(),
    status: z.enum(["sample", "draft", "verified"]),
    isSample: z.boolean(),
    sources: z.array(SourceRefSchema).min(1, "At least one source entry is required."),
    items: z.array(ItemEntrySchema).min(1, "At least one item entry is required."),
  })
  .superRefine((catalog, ctx) => {
    const majorPart = Number(catalog.schemaVersion.split(".")[0]);
    if (majorPart !== SUPPORTED_ITEM_SCHEMA_MAJOR) {
      addItemDomainIssue(
        ctx,
        "INCOMPATIBLE_SCHEMA_VERSION",
        ["schemaVersion"],
        `Unsupported schemaVersion major ${majorPart}; expected ${SUPPORTED_ITEM_SCHEMA_MAJOR}.x.x.`
      );
    }

    if (catalog.status === "sample" && !catalog.isSample) {
      addItemDomainIssue(
        ctx,
        "SAMPLE_FLAG_MISMATCH",
        ["isSample"],
        'status="sample" requires isSample to be true.'
      );
    }

    if (catalog.status === "verified") {
      if (catalog.isSample) {
        addItemDomainIssue(
          ctx,
          "UNVERIFIED_METADATA_INCOMPLETE",
          ["isSample"],
          'status="verified" cannot have isSample=true.'
        );
      }
      if (catalog.gameVersion.trim().length === 0) {
        addItemDomainIssue(
          ctx,
          "UNVERIFIED_METADATA_INCOMPLETE",
          ["gameVersion"],
          'status="verified" requires a non-empty gameVersion.'
        );
      }
      if (!catalog.lastVerifiedAt) {
        addItemDomainIssue(
          ctx,
          "UNVERIFIED_METADATA_INCOMPLETE",
          ["lastVerifiedAt"],
          'status="verified" requires lastVerifiedAt.'
        );
      }
      if (catalog.sources.length === 0) {
        addItemDomainIssue(
          ctx,
          "UNVERIFIED_METADATA_INCOMPLETE",
          ["sources"],
          'status="verified" requires at least one source entry.'
        );
      }
    } else if (catalog.gameVersion.trim().length === 0) {
      addItemDomainIssue(
        ctx,
        "SCHEMA_VALIDATION_ERROR",
        ["gameVersion"],
        "gameVersion must not be empty."
      );
    }

    const seenIds = new Set<string>();
    catalog.items.forEach((item, index) => {
      if (seenIds.has(item.id)) {
        addItemDomainIssue(
          ctx,
          "DUPLICATE_ITEM_ID",
          ["items", index, "id"],
          `Duplicate item id "${item.id}".`
        );
      } else {
        seenIds.add(item.id);
      }
    });
  });

export type ItemCatalog = z.infer<typeof ItemCatalogSchema>;

export type ItemCatalogValidationResult =
  { ok: true; data: ItemCatalog } | { ok: false; errors: ItemValidationError[] };

function extractItemErrorCode(issue: z.core.$ZodIssue): ItemValidationErrorCode {
  if (issue.code === "custom" && issue.params && typeof issue.params.errorCode === "string") {
    return issue.params.errorCode as ItemValidationErrorCode;
  }
  return "SCHEMA_VALIDATION_ERROR";
}

/** Validate a PoE2 equipment bases & uniques catalog JSON payload. */
export function validateItemCatalog(input: unknown): ItemCatalogValidationResult {
  const parsed = ItemCatalogSchema.safeParse(input);
  if (parsed.success) {
    return { ok: true, data: parsed.data };
  }

  return {
    ok: false,
    errors: parsed.error.issues.map((issue) => ({
      code: extractItemErrorCode(issue),
      path: issue.path.length > 0 ? issue.path.map(String).join(".") : "(root)",
      message: issue.message,
    })),
  };
}
