import { z } from "zod";
import { SourceRefSchema } from "../passive-tree/schema";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const WIKI_CATEGORIES = ["defences", "ailments", "mechanics", "passive-tree"] as const;

export const WikiCategorySchema = z.enum(WIKI_CATEGORIES);
export type WikiCategory = z.infer<typeof WikiCategorySchema>;

export const WIKI_CATEGORY_LABELS: Record<WikiCategory, string> = {
  defences: "防御体系",
  ailments: "异常状态",
  mechanics: "核心机制",
  "passive-tree": "天赋树机制",
};

export const WikiStatusSchema = z.enum(["draft", "review", "published"]);
export type WikiStatus = z.infer<typeof WikiStatusSchema>;

export type WikiValidationErrorCode =
  | "SCHEMA_VALIDATION_ERROR"
  | "UNVERIFIED_PUBLISHED_ARTICLE"
  | "DUPLICATE_WIKI_ID"
  | "INVALID_RELATED_ID";

export interface WikiValidationError {
  code: WikiValidationErrorCode;
  path: string;
  message: string;
}

export const WikiFrontmatterSchema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(SLUG_ID_RE, "id must be a lowercase kebab-case slug (a-z, 0-9, '-')."),
    title: z.string().trim().min(1, "title must not be empty."),
    englishTitle: z.string().trim().min(1).optional(),
    aliases: z.array(z.string().trim().min(1)).default([]),
    summary: z.string().trim().min(1, "summary must not be empty."),
    category: WikiCategorySchema,
    tags: z.array(z.string().trim().min(1)).default([]),
    relatedIds: z.array(z.string().trim().min(1)).default([]),
    relatedNodeIds: z.array(z.string().trim().min(1)).default([]),
    gameVersion: z.string().trim(),
    status: WikiStatusSchema,
    updatedAt: z.string().trim().regex(ISO_DATE_RE, "updatedAt must use YYYY-MM-DD."),
    lastVerifiedAt: z
      .string()
      .trim()
      .regex(ISO_DATE_RE, "lastVerifiedAt must use YYYY-MM-DD.")
      .optional(),
    sources: z.array(SourceRefSchema),
  })
  .superRefine((fm, ctx) => {
    if (fm.status === "published") {
      if (!fm.gameVersion) {
        ctx.addIssue({
          code: "custom",
          path: ["gameVersion"],
          message: 'status="published" requires a non-empty gameVersion.',
          params: { errorCode: "UNVERIFIED_PUBLISHED_ARTICLE" },
        });
      }
      if (!fm.lastVerifiedAt) {
        ctx.addIssue({
          code: "custom",
          path: ["lastVerifiedAt"],
          message: 'status="published" requires lastVerifiedAt (YYYY-MM-DD).',
          params: { errorCode: "UNVERIFIED_PUBLISHED_ARTICLE" },
        });
      }
      if (fm.sources.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["sources"],
          message: 'status="published" requires at least one verified source.',
          params: { errorCode: "UNVERIFIED_PUBLISHED_ARTICLE" },
        });
      }
    }
  });

export type WikiFrontmatter = z.infer<typeof WikiFrontmatterSchema>;

export interface WikiArticle {
  frontmatter: WikiFrontmatter;
  body: string;
  readingTimeMinutes: number;
  filePath?: string;
}

export type WikiFrontmatterValidationResult =
  { ok: true; data: WikiFrontmatter } | { ok: false; errors: WikiValidationError[] };

export type WikiCollectionValidationResult =
  | { ok: true; articles: WikiArticle[]; published: WikiArticle[] }
  | { ok: false; errors: WikiValidationError[] };

/** Estimate reading time in whole minutes for mixed Chinese/English Markdown content. */
export function estimateReadingTimeMinutes(body: string): number {
  const clean = body.replace(/```[\s\S]*?```/g, " ").trim();
  if (!clean) return 1;
  const hanChars = (clean.match(/\p{Script=Han}/gu) ?? []).length;
  const latinWords = (clean.match(/[a-zA-Z0-9]+/g) ?? []).length;
  const weightedUnits = hanChars + latinWords * 1.5;
  return Math.max(1, Math.ceil(weightedUnits / 350));
}

function mapZodIssue(issue: z.ZodIssue): WikiValidationError {
  const customParams =
    issue.code === "custom" ? (issue as { params?: { errorCode?: string } }).params : undefined;
  const code =
    customParams?.errorCode === "UNVERIFIED_PUBLISHED_ARTICLE"
      ? "UNVERIFIED_PUBLISHED_ARTICLE"
      : "SCHEMA_VALIDATION_ERROR";
  return {
    code,
    path: issue.path.length > 0 ? issue.path.map(String).join(".") : "(root)",
    message: issue.message,
  };
}

/** Validate a single Markdown article's frontmatter payload. */
export function validateWikiFrontmatter(input: unknown): WikiFrontmatterValidationResult {
  const parsed = WikiFrontmatterSchema.safeParse(input);
  if (parsed.success) {
    return { ok: true, data: parsed.data };
  }
  return {
    ok: false,
    errors: parsed.error.issues.map(mapZodIssue),
  };
}

/**
 * Validate a collection of parsed Wiki articles:
 * - Unique `id` across all articles
 * - Published articles must only reference other `published` articles in `relatedIds`
 */
export function validateWikiArticleCollection(
  articles: readonly WikiArticle[]
): WikiCollectionValidationResult {
  const errors: WikiValidationError[] = [];
  const seenIds = new Set<string>();
  const publishedIds = new Set<string>();

  for (const article of articles) {
    const id = article.frontmatter.id;
    const prefix = article.filePath ? `${article.filePath}:` : `${id}:`;
    if (seenIds.has(id)) {
      errors.push({
        code: "DUPLICATE_WIKI_ID",
        path: `${prefix}id`,
        message: `Duplicate wiki article id "${id}".`,
      });
    } else {
      seenIds.add(id);
    }
    if (article.frontmatter.status === "published") {
      publishedIds.add(id);
    }
  }

  for (const article of articles) {
    if (article.frontmatter.status !== "published") continue;
    const prefix = article.filePath ? `${article.filePath}:` : `${article.frontmatter.id}:`;
    for (const relId of article.frontmatter.relatedIds) {
      if (!publishedIds.has(relId)) {
        errors.push({
          code: "INVALID_RELATED_ID",
          path: `${prefix}relatedIds`,
          message: `Published article "${article.frontmatter.id}" references missing or unpublished relatedId "${relId}".`,
        });
      }
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const sorted = [...articles].sort((a, b) => a.frontmatter.id.localeCompare(b.frontmatter.id));
  const published = sorted.filter((a) => a.frontmatter.status === "published");
  return { ok: true, articles: sorted, published };
}
