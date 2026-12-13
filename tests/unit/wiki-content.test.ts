import { describe, expect, it } from "vitest";
import {
  validateWikiArticleCollection,
  validateWikiFrontmatter,
  type WikiArticle,
} from "@/domain/wiki";
import { getPublishedWikiArticles, loadAndValidateWikiArticles } from "@/services/wiki-repository";

function makePublishedArticle(id: string, relatedIds: string[] = []): WikiArticle {
  return {
    frontmatter: {
      id,
      title: `Title ${id}`,
      aliases: [],
      summary: `Summary for ${id}`,
      category: "mechanics",
      tags: ["test"],
      relatedIds,
      relatedNodeIds: [],
      gameVersion: "1.0.0",
      status: "published",
      updatedAt: "2026-12-14",
      lastVerifiedAt: "2026-12-14",
      sources: [
        {
          name: "Grinding Gear Games Official PoE2 Skill Tree Export",
          url: "https://github.com/grindinggear/poe2-skilltree-export",
        },
      ],
    },
    body: "Sample content body",
    readingTimeMinutes: 1,
  };
}

describe("Wiki frontmatter & collection validation (v0.2.0)", () => {
  it("accepts valid published and draft frontmatter", () => {
    const pub = validateWikiFrontmatter({
      id: "freeze",
      title: "冻结",
      summary: "Freeze mechanics summary",
      category: "ailments",
      tags: ["冰霜"],
      gameVersion: "1.0.0",
      status: "published",
      updatedAt: "2026-12-14",
      lastVerifiedAt: "2026-12-14",
      sources: [{ name: "Official PoE2 1.0.0 Export" }],
    });
    expect(pub.ok).toBe(true);

    const draft = validateWikiFrontmatter({
      id: "draft-topic",
      title: "Draft Topic",
      summary: "Work in progress",
      category: "mechanics",
      gameVersion: "",
      status: "draft",
      updatedAt: "2026-12-14",
      sources: [],
    });
    expect(draft.ok).toBe(true);
  });

  it("rejects published frontmatter without gameVersion, lastVerifiedAt, or sources", () => {
    const res = validateWikiFrontmatter({
      id: "incomplete-pub",
      title: "Incomplete",
      summary: "Missing metadata",
      category: "defences",
      gameVersion: "",
      status: "published",
      updatedAt: "2026-12-14",
      sources: [],
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.some((e) => e.code === "UNVERIFIED_PUBLISHED_ARTICLE")).toBe(true);
      expect(res.errors.length).toBe(3);
    }
  });

  it("rejects duplicate IDs and unpublished relatedIds", () => {
    const a1 = makePublishedArticle("alpha", ["missing-slug"]);
    const dup = validateWikiArticleCollection([a1, makePublishedArticle("alpha")]);
    expect(dup.ok).toBe(false);
    if (!dup.ok) {
      expect(dup.errors.some((e) => e.code === "DUPLICATE_WIKI_ID")).toBe(true);
      expect(dup.errors.some((e) => e.code === "INVALID_RELATED_ID")).toBe(true);
    }
  });

  it("loads repository content/mechanics/ with 13 published articles and excludes drafts", async () => {
    const allResult = await loadAndValidateWikiArticles();
    expect(allResult.ok).toBe(true);
    if (!allResult.ok) return;

    expect(allResult.articles.length).toBeGreaterThanOrEqual(14);
    const published = await getPublishedWikiArticles();
    expect(published).toHaveLength(13);
    for (const id of [
      "energy-shield",
      "critical-and-accuracy",
      "spirit-and-mana",
      "ignite-bleed-poison",
      "recoup-and-leech",
      "resistances-and-penetration",
      "flasks-and-charms",
      "minions-and-totems",
    ]) {
      expect(published.some((a) => a.frontmatter.id === id)).toBe(true);
    }
    expect(published.some((a) => a.frontmatter.id === "draft-endgame-atlas")).toBe(false);
  });
});
