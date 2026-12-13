import { z } from "zod";
import { MAX_SKILL_LINK_GROUPS, SkillLinkGroupSchema } from "../skills/linker";

export const SAVED_BUILD_LIBRARY_VERSION = "1.0.0" as const;
export const SAVED_BUILDS_STORAGE_KEY = "poe2-wiki:saved-builds:v1" as const;
export const MAX_SAVED_BUILDS = 30;

export const SavedPassiveBuildSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1).max(80),
  datasetId: z.string().trim().min(1),
  ascendancyId: z.string().trim().min(1).nullable(),
  startNodeId: z.string().trim().min(1),
  targetNodeIds: z.array(z.string().trim().min(1)).max(50),
  pointBudget: z.number().int().min(0).max(200),
  benefitWeights: z.record(z.string(), z.number().refine(Number.isFinite)),
  skillLinks: z.array(SkillLinkGroupSchema).max(MAX_SKILL_LINK_GROUPS).optional(),
  savedAt: z.string().trim().min(1),
});

export const SavedBuildLibrarySchema = z.object({
  version: z.literal(SAVED_BUILD_LIBRARY_VERSION),
  builds: z.array(SavedPassiveBuildSchema),
});

export type SavedPassiveBuild = z.infer<typeof SavedPassiveBuildSchema>;

/** Parse serialized localStorage JSON into validated builds; falls back safely to `[]` on invalid input. */
export function parseSavedBuildLibrary(raw: string | null | undefined): SavedPassiveBuild[] {
  if (!raw || !raw.trim()) {
    return [];
  }
  try {
    const parsedJson: unknown = JSON.parse(raw);
    const result = SavedBuildLibrarySchema.safeParse(parsedJson);
    if (result.success) {
      return result.data.builds.slice(0, MAX_SAVED_BUILDS);
    }
    return [];
  } catch {
    return [];
  }
}

/** Serialize saved builds into versioned JSON storage payload. */
export function serializeSavedBuildLibrary(builds: readonly SavedPassiveBuild[]): string {
  return JSON.stringify({
    version: SAVED_BUILD_LIBRARY_VERSION,
    builds: builds.slice(0, MAX_SAVED_BUILDS),
  });
}

/** Insert or replace a saved build at the front of the library, capping at MAX_SAVED_BUILDS. */
export function upsertSavedBuild(
  builds: readonly SavedPassiveBuild[],
  incoming: SavedPassiveBuild
): SavedPassiveBuild[] {
  const validated = SavedPassiveBuildSchema.parse(incoming);
  const remaining = builds.filter((item) => item.id !== validated.id);
  return [validated, ...remaining].slice(0, MAX_SAVED_BUILDS);
}

/** Rename an existing saved build when the new name is non-empty. */
export function renameSavedBuild(
  builds: readonly SavedPassiveBuild[],
  id: string,
  nextName: string
): SavedPassiveBuild[] {
  const trimmed = nextName.trim().slice(0, 80);
  if (!trimmed) {
    return [...builds];
  }
  return builds.map((item) => (item.id === id ? { ...item, name: trimmed } : item));
}

/** Delete a saved build by ID. */
export function deleteSavedBuild(
  builds: readonly SavedPassiveBuild[],
  id: string
): SavedPassiveBuild[] {
  return builds.filter((item) => item.id !== id);
}
