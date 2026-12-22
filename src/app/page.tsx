import { WebHomepage } from "@/design-system";
import {
  getOfficialClassCatalog,
  getOfficialItemCatalog,
  getOfficialPassiveTreeGraph,
  getOfficialSkillCatalog,
  getPublishedWikiArticles,
} from "@/services/wiki-repository";

export default async function HomePage() {
  const [publishedArticles, officialGraph, classCatalog, skillCatalog, itemCatalog] =
    await Promise.all([
      getPublishedWikiArticles(),
      getOfficialPassiveTreeGraph(),
      getOfficialClassCatalog(),
      getOfficialSkillCatalog(),
      getOfficialItemCatalog(),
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
    />
  );
}
