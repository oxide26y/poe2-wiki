import fs from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { WebHomepage } from "@/design-system";
import { validatePassiveTreeGraph } from "@/domain/passive-tree";
import {
  getOfficialClassCatalog,
  getOfficialItemCatalog,
  getOfficialPassiveTreeGraph,
  getOfficialSkillCatalog,
  getPublishedWikiArticles,
} from "@/services/wiki-repository";

export const metadata: Metadata = {
  title: "Web PC V1.0 · Sprint 04 Homepage & Workbench（HOME-001..010）",
  description:
    "PoE2 Wiki Web PC V1.0 首页工作台与核心资料入口（HOME-001..010）真实数据隔离预览页。",
};

async function loadSamplePassiveGraph() {
  const samplePath = path.join(process.cwd(), "data", "passive-tree", "sample-graph.json");
  const rawJson = await fs.readFile(samplePath, "utf8");
  const parsed: unknown = JSON.parse(rawJson);
  const validation = validatePassiveTreeGraph(parsed);
  return validation.ok ? validation.data : undefined;
}

export default async function Sprint04HomepagePreviewPage() {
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
    (acc, cls) => acc + cls.ascendancies.reduce((sum, a) => sum + a.nodeCount, 0),
    0
  );

  const articles = publishedArticles.map((article) => ({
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
      previewMode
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
      articles={articles}
      sampleGraph={sampleGraph}
    />
  );
}
