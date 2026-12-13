import { z } from "zod";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SEMVER_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/;

export const ManifestSourceSchema = z.object({
  name: z.string().trim().min(1, "Source name must not be empty."),
  url: z
    .string()
    .trim()
    .url("Source url must be a valid URL.")
    .refine((val) => /^https?:\/\//i.test(val), "Source url must use http or https.")
    .optional(),
  license: z.string().trim().min(1).optional(),
  note: z.string().trim().min(1).optional(),
});

export const DataManifestSchema = z
  .object({
    gameVersion: z.string().trim().min(1, "gameVersion must not be empty."),
    schemaVersion: z.string().trim().regex(SEMVER_RE, "schemaVersion must be valid semver."),
    updatedAt: z.string().trim().regex(ISO_DATE_RE, "updatedAt must use YYYY-MM-DD format."),
    dataRevision: z.number().int().min(0, "dataRevision must be a non-negative integer."),
    status: z.enum(["sample", "draft", "verified"]),
    isSample: z.boolean(),
    sources: z.array(ManifestSourceSchema),
  })
  .superRefine((data, ctx) => {
    if (data.status === "sample" && !data.isSample) {
      ctx.addIssue({
        code: "custom",
        path: ["isSample"],
        message: 'status="sample" requires isSample to be true.',
      });
    }
    if (data.status === "verified" && (data.isSample || data.sources.length === 0)) {
      ctx.addIssue({
        code: "custom",
        path: ["status"],
        message: 'status="verified" requires isSample=false and at least one source.',
      });
    }
  });

export type ManifestSource = z.infer<typeof ManifestSourceSchema>;
export type DataManifest = z.infer<typeof DataManifestSchema>;

export interface ManifestValidationError {
  path: string;
  message: string;
}

export type ManifestValidationResult =
  { ok: true; data: DataManifest } | { ok: false; errors: ManifestValidationError[] };

/** Validate a data/manifest.json payload without framework or filesystem dependencies. */
export function validateDataManifest(input: unknown): ManifestValidationResult {
  const parsed = DataManifestSchema.safeParse(input);
  if (parsed.success) {
    return { ok: true, data: parsed.data };
  }

  return {
    ok: false,
    errors: parsed.error.issues.map((issue) => ({
      path: issue.path.length > 0 ? issue.path.join(".") : "(root)",
      message: issue.message,
    })),
  };
}
