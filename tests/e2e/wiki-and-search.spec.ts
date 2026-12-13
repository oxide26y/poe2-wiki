import { expect, test } from "@playwright/test";

test.describe("Mechanics Wiki (v0.2.0) & Unified Bilingual Search (v0.3.0)", () => {
  test("searches from Home with ES abbreviation, inspects Energy Shield article, and jumps to official node", async ({
    page,
  }) => {
    await page.goto("/");

    // 1. Home quick search -> /search?q=ES
    await page.getByTestId("home-search-input").fill("ES");
    await page.getByTestId("home-search-submit").click();
    await expect(page).toHaveURL(/\/search\?q=ES/);

    await expect(page.getByTestId("search-index-ready")).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("search-synonyms")).toContainText("energy shield");
    await expect(page.getByTestId("search-highlight").first()).toBeVisible();

    const energyShieldHit = page.getByTestId("search-result-wiki:energy-shield");
    await expect(energyShieldHit).toBeVisible();
    await energyShieldHit.click();

    // 2. Wiki detail page metadata, sources & related PoE2 1.0.0 node links
    await expect(page).toHaveURL(/\/wiki\/energy-shield$/);
    await expect(page.getByRole("heading", { level: 1, name: "能量护盾" })).toBeVisible();
    await expect(page.getByTestId("wiki-sources")).toContainText("Grinding Gear Games");
    await expect(page.getByTestId("wiki-related-nodes")).toContainText("Zealot's Oath");
  });

  test("filters mechanics directory and returns 404 for unpublished drafts", async ({ page }) => {
    await page.goto("/mechanics");

    const viewport = page.viewportSize();
    if ((viewport?.width ?? 0) < 768) {
      await page.getByTestId("mobile-filter-toggle").click();
    }

    await page.getByTestId("category-filter-ailments").click();
    await expect(page.getByTestId("wiki-card-freeze")).toBeVisible();
    await expect(page.getByTestId("wiki-card-shock")).toBeVisible();
    await expect(page.getByTestId("wiki-card-energy-shield")).toBeHidden();

    // Draft article must return 404 and not be exposed publicly
    const draftResponse = await page.goto("/wiki/draft-endgame-atlas");
    expect(draftResponse?.status()).toBe(404);
  });

  test("finds Zealot's Oath via Chinese query 狂热誓言, deep-links to /passive-tree?node=52, and handles empty search", async ({
    page,
  }) => {
    await page.goto("/search");
    await expect(page.getByTestId("search-index-ready")).toBeVisible({ timeout: 15000 });

    const input = page.getByTestId("global-search-input");
    await input.fill("完全不存在的词条xyz");
    await expect(page.getByTestId("global-search-empty")).toBeVisible();

    await input.fill("狂热誓言");
    expect(new URL(page.url()).searchParams.get("q")).toBe("狂热誓言");
    await page.getByTestId("search-kind-passive").click();
    expect(new URL(page.url()).searchParams.get("type")).toBe("passive_node");
    const zealotNodeHit = page.getByTestId("search-result-node:52");
    await expect(zealotNodeHit).toBeVisible();
    await zealotNodeHit.click();

    await expect(page).toHaveURL(/\/passive-tree\?node=52$/);
    await expect(page.getByTestId("official-data-badge")).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("inspected-node")).toContainText("Zealot's Oath");
    await expect(page.getByTestId("inspected-node")).toContainText("(52)");

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

    // SEO robots.txt & sitemap.xml verification
    const robotsRes = await page.request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain("sitemap.xml");

    const sitemapRes = await page.request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain("/wiki/energy-shield");
    expect(sitemapText).toContain("/wiki/recoup-and-leech");
    expect(sitemapText).not.toContain("draft-endgame-atlas");
  });
});
