import fs from "node:fs/promises";
import path from "node:path";
import {
  SEARCH_INDEX_SCHEMA_VERSION,
  buildSearchDocuments,
  createMiniSearchIndex,
  type SearchIndexPayload,
} from "@/domain/search";
import { getOfficialPassiveTreeGraph, getPublishedWikiArticles } from "./wiki-repository";

export const GENERATED_SEARCH_INDEX_PATH = path.join(
  process.cwd(),
  "src",
  "generated",
  "search-index.json"
);

/** Build the unified MiniSearch index payload from published Wiki articles + PoE2 1.0.0 nodes. */
export async function buildSearchIndexPayload(): Promise<SearchIndexPayload> {
  const [articles, officialGraph] = await Promise.all([
    getPublishedWikiArticles(),
    getOfficialPassiveTreeGraph(),
  ]);

  const docs = buildSearchDocuments(articles, officialGraph);
  const miniSearch = createMiniSearchIndex(docs);

  return {
    schemaVersion: SEARCH_INDEX_SCHEMA_VERSION,
    generatedAt: new Date().toISOString(),
    gameVersion: officialGraph.metadata.gameVersion,
    wikiCount: articles.length,
    nodeCount: officialGraph.nodes.length,
    totalCount: docs.length,
    indexJson: JSON.stringify(miniSearch),
  };
}

/** Build and write `src/generated/search-index.json` for production builds. */
export async function writeSearchIndexFile(
  outPath: string = GENERATED_SEARCH_INDEX_PATH
): Promise<{ payload: SearchIndexPayload; byteLength: number }> {
  const payload = await buildSearchIndexPayload();
  const serialized = JSON.stringify(payload);
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, serialized, "utf8");
  return { payload, byteLength: Buffer.byteLength(serialized, "utf8") };
}

/** Read prebuilt `src/generated/search-index.json` if present, else build on demand (e.g. `next dev`). */
export async function getOrBuildSearchIndexPayload(): Promise<SearchIndexPayload> {
  try {
    const raw = await fs.readFile(GENERATED_SEARCH_INDEX_PATH, "utf8");
    const parsed = JSON.parse(raw) as SearchIndexPayload;
    if (
      parsed &&
      parsed.schemaVersion === SEARCH_INDEX_SCHEMA_VERSION &&
      typeof parsed.indexJson === "string"
    ) {
      return parsed;
    }
  } catch {
    // Fallback to on-demand build when generated file does not exist yet
  }
  return buildSearchIndexPayload();
}
