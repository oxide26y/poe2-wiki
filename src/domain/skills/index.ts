export {
  SKILL_CATALOG_SCHEMA_VERSION,
  SkillGemCategorySchema,
  SkillGemAttributeSchema,
  SkillGemEntrySchema,
  SkillCatalogSchema,
  validateSkillCatalog,
  type SkillGemCategory,
  type SkillGemAttribute,
  type SkillGemEntry,
  type SkillCatalog,
  type SkillValidationError,
  type SkillCatalogValidationResult,
} from "./schema";

export {
  GEM_TYPE_ZH_LABELS,
  GEM_TAG_ZH_LABELS,
  CORE_SKILL_ZH_NAMES,
  parsePobGemsLua,
  parsePobSkillEffectsLua,
  type PobSkillEffectDetails,
  type ParsePobGemsOptions,
} from "./pob-gems-parser";
