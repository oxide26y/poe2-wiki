import {
  getOfficialPassiveTreeGraph,
  loadAndValidateWikiArticles,
} from "../src/services/wiki-repository";

async function main(): Promise<void> {
  const result = await loadAndValidateWikiArticles();
  if (!result.ok) {
    console.error("[FAIL] Wiki content validation failed:");
    for (const err of result.errors) {
      console.error(`  - [${err.code}] ${err.path}: ${err.message}`);
    }
    process.exit(1);
  }

  const officialGraph = await getOfficialPassiveTreeGraph();
  const nodeIds = new Set(officialGraph.nodes.map((node) => node.id));
  const nodeRefErrors: string[] = [];

  for (const article of result.published) {
    for (const nodeId of article.frontmatter.relatedNodeIds) {
      if (!nodeIds.has(nodeId)) {
        nodeRefErrors.push(
          `${article.filePath ?? article.frontmatter.id}: relatedNodeIds references unknown PoE2 node "${nodeId}"`
        );
      }
    }
  }

  if (nodeRefErrors.length > 0) {
    console.error("[FAIL] Wiki relatedNodeIds check failed:");
    for (const msg of nodeRefErrors) {
      console.error(`  - ${msg}`);
    }
    process.exit(1);
  }

  const draftCount = result.articles.length - result.published.length;
  console.log(
    `[PASS] content/mechanics/: total=${result.articles.length}, published=${result.published.length}, nonPublished=${draftCount}, passiveTreeNodesVerified=${officialGraph.nodes.length}`
  );
}

main().catch((err: unknown) => {
  console.error("[FAIL] validate-content:", err instanceof Error ? err.message : err);
  process.exit(1);
});
