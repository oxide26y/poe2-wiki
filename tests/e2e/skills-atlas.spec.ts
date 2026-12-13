import { expect, test } from "@playwright/test";

test.describe("v1.5.0 Skills & Support Gems Atlas (/skills)", () => {
  test("serves validated /api/skills, filters active/support gems, opens modal, and integrates with /search", async ({
    page,
  }) => {
    const apiRes = await page.request.get("/api/skills");
    expect(apiRes.status()).toBe(200);
    const apiJson = (await apiRes.json()) as { gems?: unknown[] };
    expect(apiJson.gems?.length).toBeGreaterThanOrEqual(1200);

    for (const vp of [
      { width: 360, height: 800 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto("/skills");

      await expect(page.getByTestId("skills-result-count")).toContainText("1248");

      // Filter to active INT gems & search 冰霜新星
      await page.getByTestId("skill-cat-active").click();
      await page.getByTestId("skill-attr-INT").click();
      await page.getByTestId("skills-search-input").fill("冰霜新星");

      const iceNovaCard = page.getByTestId("skill-card-ice-nova");
      await expect(iceNovaCard).toBeVisible();
      await iceNovaCard.click();

      const modal = page.getByTestId("skill-detail-modal");
      await expect(modal).toBeVisible();
      await expect(modal).toContainText("Ice Nova");
      await expect(page.getByTestId("skill-combat-stats")).toBeVisible();
      await page.getByTestId("close-skill-modal").click();
      await expect(modal).toHaveCount(0);

      // Reset search & test pagination button
      await page.getByTestId("skills-search-input").fill("");
      await page.getByTestId("skill-cat-all").click();
      await page.getByTestId("skill-attr-ALL").click();
      await page.getByTestId("skills-load-more").click();
      await expect(page.getByTestId("skills-result-count")).toContainText("当前展示 72 颗");

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBeLessThanOrEqual(1);
    }

    // Verify new PoE2 mechanics guides render cleanly with mobile table cards on 360px
    await page.setViewportSize({ width: 360, height: 800 });
    for (const slug of ["resistances-and-penetration", "flasks-and-charms", "minions-and-totems"]) {
      await page.goto(`/wiki/${slug}`);
      await expect(page.getByTestId("wiki-table-mobile-cards").first()).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBeLessThanOrEqual(1);
    }

    // Verify unified search recalls 技能宝石
    await page.goto("/search");
    await expect(page.getByTestId("search-index-ready")).toContainText("技能宝石 1248 颗", {
      timeout: 15000,
    });
    await page.getByTestId("search-kind-skill").click();
    await page.getByTestId("global-search-input").fill("冰霜新星");
    await expect(page.getByTestId("search-result-skill:ice-nova")).toBeVisible();
  });
});
