import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { validateClassCatalog, type ClassCatalog } from "@/domain/classes";
import { validateItemCatalog, type ItemCatalog } from "@/domain/items";
import {
  validateAscendancyCatalog,
  validatePassiveTreeGraph,
  type AscendancyCatalog,
  type PassiveTreeGraph,
} from "@/domain/passive-tree";
import { validateSkillCatalog, type SkillCatalog } from "@/domain/skills";
import {
  estimateReadingTimeMinutes,
  validateWikiArticleCollection,
  validateWikiFrontmatter,
  type WikiArticle,
  type WikiCollectionValidationResult,
  type WikiValidationError,
} from "@/domain/wiki";

const MECHANICS_DIR = path.join(process.cwd(), "content", "mechanics");
const OFFICIAL_TREE_PATH = path.join(process.cwd(), "data", "passive-tree", "poe2-1.0.0.json");
const OFFICIAL_ASCENDANCIES_PATH = path.join(
  process.cwd(),
  "data",
  "ascendancies",
  "poe2-1.0.0.json"
);
const OFFICIAL_CLASSES_PATH = path.join(process.cwd(), "data", "classes", "poe2-1.0.0.json");
const OFFICIAL_SKILLS_PATH = path.join(process.cwd(), "data", "skills", "poe2-1.0.0.json");
const OFFICIAL_ITEMS_PATH = path.join(process.cwd(), "data", "items", "poe2-1.0.0.json");

/** Parse and validate all Markdown mechanics articles in `content/mechanics/`. */
export async function loadAndValidateWikiArticles(): Promise<WikiCollectionValidationResult> {
  const entries = await fs.readdir(MECHANICS_DIR, { withFileTypes: true });
  const mdFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name)
    .sort();

  const errors: WikiValidationError[] = [];
  const parsedArticles: WikiArticle[] = [];

  for (const fileName of mdFiles) {
    const fullPath = path.join(process.cwd(), "content", "mechanics", fileName);
    const relPath = `content/mechanics/${fileName}`;
    const raw = await fs.readFile(fullPath, "utf8");
    const parsed = matter(raw);
    const fmResult = validateWikiFrontmatter(parsed.data);

    if (!fmResult.ok) {
      for (const err of fmResult.errors) {
        errors.push({
          code: err.code,
          path: `${relPath}:${err.path}`,
          message: err.message,
        });
      }
      continue;
    }

    const body = parsed.content.trim();
    parsedArticles.push({
      frontmatter: fmResult.data,
      body,
      readingTimeMinutes: estimateReadingTimeMinutes(body),
      filePath: relPath,
    });
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return validateWikiArticleCollection(parsedArticles);
}

/** Return only `status: "published"` Wiki articles; throws if repository validation fails. */
export async function getPublishedWikiArticles(): Promise<WikiArticle[]> {
  const result = await loadAndValidateWikiArticles();
  if (!result.ok) {
    const summary = result.errors.map((e) => `[${e.code}] ${e.path}: ${e.message}`).join("; ");
    throw new Error(`Wiki content validation failed: ${summary}`);
  }
  return result.published;
}

/** Return a single published Wiki article by `id`/slug, or `null` for drafts/unknown slugs. */
export async function getPublishedWikiArticleBySlug(slug: string): Promise<WikiArticle | null> {
  const published = await getPublishedWikiArticles();
  return published.find((article) => article.frontmatter.id === slug) ?? null;
}

/** Load and validate the verified official PoE2 1.0.0 passive tree JSON on server/build. */
export async function getOfficialPassiveTreeGraph(): Promise<PassiveTreeGraph> {
  const rawText = await fs.readFile(OFFICIAL_TREE_PATH, "utf8");
  const parsed: unknown = JSON.parse(rawText);
  const validation = validatePassiveTreeGraph(parsed);
  if (!validation.ok) {
    const first = validation.errors[0];
    throw new Error(
      `Official PoE2 tree validation failed: [${first?.code ?? "SCHEMA_VALIDATION_ERROR"}] ${first?.message ?? "unknown"}`
    );
  }
  return validation.data;
}

/** Load and validate the verified official PoE2 1.0.0 ascendancy catalog on server/build. */
export async function getOfficialAscendancyCatalog(): Promise<AscendancyCatalog> {
  const rawText = await fs.readFile(OFFICIAL_ASCENDANCIES_PATH, "utf8");
  const parsed: unknown = JSON.parse(rawText);
  const validation = validateAscendancyCatalog(parsed);
  if (!validation.ok) {
    const first = validation.errors[0];
    throw new Error(
      `Official PoE2 ascendancy validation failed: [${first?.code ?? "SCHEMA_VALIDATION_ERROR"}] ${first?.message ?? "unknown"}`
    );
  }
  return validation.data;
}

/** Load and validate the verified official PoE2 1.0.0 classes & ascendancies catalog on server/build. */
export async function getOfficialClassCatalog(): Promise<ClassCatalog> {
  const rawText = await fs.readFile(OFFICIAL_CLASSES_PATH, "utf8");
  const parsed: unknown = JSON.parse(rawText);
  const validation = validateClassCatalog(parsed);
  if (!validation.ok) {
    const first = validation.errors[0];
    throw new Error(
      `Official PoE2 class catalog validation failed: [${first?.code ?? "SCHEMA_VALIDATION_ERROR"}] ${first?.message ?? "unknown"}`
    );
  }
  return validation.data;
}

/** Load and validate the verified PoE2 1.0.0 skills & support gems catalog on server/build. */
export async function getOfficialSkillCatalog(): Promise<SkillCatalog> {
  const rawText = await fs.readFile(OFFICIAL_SKILLS_PATH, "utf8");
  const parsed: unknown = JSON.parse(rawText);
  const validation = validateSkillCatalog(parsed);
  if (!validation.ok) {
    const first = validation.errors[0];
    throw new Error(
      `Official PoE2 skill catalog validation failed: [${first?.code ?? "SCHEMA_VALIDATION_ERROR"}] ${first?.message ?? "unknown"}`
    );
  }
  return validation.data;
}

/** Load and validate the verified PoE2 1.0.0 equipment bases & uniques catalog on server/build. */
export async function getOfficialItemCatalog(): Promise<ItemCatalog> {
  const rawText = await fs.readFile(OFFICIAL_ITEMS_PATH, "utf8");
  const parsed: unknown = JSON.parse(rawText);
  const validation = validateItemCatalog(parsed);
  if (!validation.ok) {
    const first = validation.errors[0];
    throw new Error(
      `Official PoE2 item catalog validation failed: [${first?.code ?? "SCHEMA_VALIDATION_ERROR"}] ${first?.message ?? "unknown"}`
    );
  }
  return validation.data;
}
