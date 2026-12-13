import type { MetadataRoute } from "next";
import { getPublishedWikiArticles } from "@/services/wiki-repository";

const SITE_BASE_URL = "https://poe2-wiki-six.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const published = await getPublishedWikiArticles();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_BASE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_BASE_URL}/mechanics`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_BASE_URL}/search`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_BASE_URL}/passive-tree`, changeFrequency: "weekly", priority: 0.9 },
  ];

  const wikiRoutes: MetadataRoute.Sitemap = published.map((article) => ({
    url: `${SITE_BASE_URL}/wiki/${article.frontmatter.id}`,
    lastModified: article.frontmatter.updatedAt,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...wikiRoutes];
}
