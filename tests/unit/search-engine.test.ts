import { describe, expect, it } from "vitest";
import {
  buildHighlightTerms,
  buildSearchDocuments,
  createMiniSearchIndex,
  loadMiniSearchIndex,
  runUnifiedSearch,
  splitHighlightSegments,
  tokenizeBilingual,
} from "@/domain/search";
import {
  getOfficialAscendancyCatalog,
  getOfficialPassiveTreeGraph,
  loadAndValidateWikiArticles,
} from "@/services/wiki-repository";

describe("Unified bilingual search engine (v0.3.0 / ADR-003)", () => {
  it("tokenizes mixed CJK unigrams/bigrams and lowercase ASCII words", () => {
    const indexTokens = tokenizeBilingual("能量护盾 ES Energy Shield 1.0.0", "title");
    expect(indexTokens).toContain("能量护盾");
    expect(indexTokens).toContain("能");
    expect(indexTokens).toContain("能量");
    expect(indexTokens).toContain("护盾");
    expect(indexTokens).toContain("es");
    expect(indexTokens).toContain("energy");
    expect(indexTokens).toContain("shield");

    const queryTokens = tokenizeBilingual("能量护盾 ES");
    expect(queryTokens).toContain("能量护盾");
    expect(queryTokens).toContain("能量");
    expect(queryTokens).toContain("护盾");
    expect(queryTokens).toContain("es");
    expect(queryTokens).not.toContain("能");
    expect(tokenizeBilingual("盾")).toEqual(["盾"]);
  });

  it("recalls published Wiki articles, main tree nodes & ascendancy nodes via CJK/abbreviation/English queries while excluding drafts", async () => {
    const [collection, officialGraph, ascendancyCatalog] = await Promise.all([
      loadAndValidateWikiArticles(),
      getOfficialPassiveTreeGraph(),
      getOfficialAscendancyCatalog(),
    ]);
    expect(collection.ok).toBe(true);
    if (!collection.ok) return;

    const docs = buildSearchDocuments(collection.articles, officialGraph, ascendancyCatalog);
    expect(docs.some((d) => d.id === "wiki:draft-endgame-atlas")).toBe(false);
    expect(docs.filter((d) => d.kind === "wiki")).toHaveLength(10);
    expect(docs.filter((d) => d.kind === "passive_node")).toHaveLength(4481);
    expect(docs.filter((d) => d.kind === "ascendancy_node")).toHaveLength(506);

    const serialized = JSON.stringify(createMiniSearchIndex(docs));
    const index = loadMiniSearchIndex(serialized);

    // Abbreviation recall: "ES" -> energy-shield wiki + Energy Shield passive nodes
    const esRes = runUnifiedSearch(index, "ES");
    expect(esRes.matchedSynonyms.length).toBeGreaterThan(0);
    expect(esRes.items[0]?.id).toBe("wiki:energy-shield");

    // Chinese term -> official English keystone node "Zealot's Oath" (id 52)
    const zealotRes = runUnifiedSearch(index, "狂热誓言", { kind: "passive_node" });
    expect(
      zealotRes.items.some((item) => item.id === "node:52" && item.title === "Zealot's Oath")
    ).toBe(true);

    // Chinese partial/bigram recall
    const freezeRes = runUnifiedSearch(index, "冻结");
    expect(freezeRes.items.some((item) => item.id === "wiki:freeze")).toBe(true);

    const shockRes = runUnifiedSearch(index, "感电");
    expect(shockRes.items.some((item) => item.id === "wiki:shock")).toBe(true);

    // New v1.0.0 articles & synonym expansions (CI / 瓦尔冥约)
    const ciRes = runUnifiedSearch(index, "CI");
    expect(ciRes.items.some((item) => item.id === "wiki:ignite-bleed-poison")).toBe(true);
    expect(ciRes.items.some((item) => item.id === "node:56349")).toBe(true);

    const vaalPactRes = runUnifiedSearch(index, "瓦尔冥约");
    expect(vaalPactRes.items.some((item) => item.id === "wiki:recoup-and-leech")).toBe(true);
    expect(vaalPactRes.items.some((item) => item.id === "node:33369")).toBe(true);

    // Chinese ascendancy queries -> Warrior1 (Titan) & Sorceress1 (Stormweaver) ascendancy nodes
    const titanAscRes = runUnifiedSearch(index, "泰坦", { kind: "ascendancy_node" });
    expect(
      titanAscRes.items.some(
        (item) =>
          item.id === "asc:Warrior1:32534" && item.href === "/passive-tree?asc=Warrior1&node=32534"
      )
    ).toBe(true);

    const stormweaverAscRes = runUnifiedSearch(index, "风暴编织者", { kind: "ascendancy_node" });
    expect(
      stormweaverAscRes.items.some(
        (item) =>
          item.id === "asc:Sorceress1:40721" &&
          item.href === "/passive-tree?asc=Sorceress1&node=40721"
      )
    ).toBe(true);

    // Empty / unmatched checks
    expect(runUnifiedSearch(index, "").totalHits).toBe(0);
    expect(runUnifiedSearch(index, "完全不存在的词条xyz").totalHits).toBe(0);
  });

  it("splits search highlight segments safely for matched queries and synonyms", () => {
    const terms = buildHighlightTerms("ES", ["es", "能量护盾", "energy shield"]);
    const segments = splitHighlightSegments("能量护盾（Energy Shield / ES）", terms);
    expect(segments.filter((s) => s.highlighted).map((s) => s.text)).toEqual([
      "能量护盾",
      "Energy Shield",
      "ES",
    ]);
    expect(splitHighlightSegments("无关文本", terms)).toEqual([
      { text: "无关文本", highlighted: false },
    ]);
  });
});
