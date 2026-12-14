import path from "node:path";
import { writeSearchIndexFile } from "../src/services/search-index-builder";

async function main(): Promise<void> {
  const { payload, byteLength } = await writeSearchIndexFile();
  const relOut = path.join("src", "generated", "search-index.json").replace(/\\/g, "/");
  console.log(
    `[OK] Built search index -> ${relOut} (wiki=${payload.wikiCount}, classes=${payload.classCount}, skills=${payload.skillCount}, items=${payload.itemCount ?? 0}, nodes=${payload.nodeCount}, ascendancies=${payload.ascendancyCount}, ascendancyNodes=${payload.ascendancyNodeCount}, total=${payload.totalCount}, ${(byteLength / 1024).toFixed(1)} KB)`
  );
}

main().catch((err: unknown) => {
  console.error("[FAIL] build-search-index:", err instanceof Error ? err.message : err);
  process.exit(1);
});
