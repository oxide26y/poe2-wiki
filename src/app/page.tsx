import fs from "node:fs/promises";
import path from "node:path";
import { WebHomepage } from "@/design-system";
import { validatePassiveTreeGraph } from "@/domain/passive-tree";
import {
  getOfficialClassCatalog,
  getOfficialItemCatalog,
  getOfficialPassiveTreeGraph,
  getOfficialSkillCatalog,
  getPublishedWikiArticles,
} from "@/services/wiki-repository";

async function loadSamplePassiveGraph() {
  const samplePath = path.join(process.cwd(), "data", "passive-tree", "sample-graph.json");
  const rawJson = await fs.readFile(samplePath, "utf8");
  const parsed: unknown = JSON.parse(rawJson);
  const validation = validatePassiveTreeGraph(parsed);
  return validation.ok ? validation.data : undefined;
}

export default async function HomePage() {
  const [publishedArticles, officialGraph, classCatalog, skillCatalog, itemCatalog, sampleGraph] =
    await Promise.all([
      getPublishedWikiArticles(),
      getOfficialPassiveTreeGraph(),
      getOfficialClassCatalog(),
      getOfficialSkillCatalog(),
      getOfficialItemCatalog(),
      loadSamplePassiveGraph(),
    ]);

  const totalAscendancies = classCatalog.classes.reduce((acc, c) => acc + c.ascendancies.length, 0);
  const totalAscNodes = classCatalog.classes.reduce(
    (acc, cls) => acc + cls.ascendancies.reduce((s, a) => s + a.nodeCount, 0),
    0
  );

  const articlePreviews = publishedArticles.map((article) => ({
    id: article.frontmatter.id,
    title: article.frontmatter.title,
    englishTitle: article.frontmatter.englishTitle,
    summary: article.frontmatter.summary,
    category: article.frontmatter.category,
    gameVersion: article.frontmatter.gameVersion,
    tags: article.frontmatter.tags,
  }));

  return (
    <WebHomepage
      embedded
      gameVersion={officialGraph.metadata.gameVersion}
      stats={{
        nodeCount: officialGraph.nodes.length,
        edgeCount: officialGraph.edges.length,
        classCount: classCatalog.classes.length,
        ascendancyCount: totalAscendancies,
        ascendancyNodeCount: totalAscNodes,
        skillCount: skillCatalog.gems.length,
        itemCount: itemCatalog.items.length,
        articleCount: publishedArticles.length,
      }}
      articles={articlePreviews}
      sampleGraph={sampleGraph}
    />
  );
}
