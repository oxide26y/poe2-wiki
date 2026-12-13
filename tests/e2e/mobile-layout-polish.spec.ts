import { expect, test } from "@playwright/test";

const MOBILE_VIEWPORTS = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
] as const;

test.describe("Mobile UX & Dense Table Layout Polish", () => {
  for (const vp of MOBILE_VIEWPORTS) {
    test(`renders wiki markdown tables as readable cards by default at ${vp.width}px and toggles to horizontal table without page overflow`, async ({
      page,
    }) => {
      await page.setViewportSize(vp);

      for (const slug of ["ignite-bleed-poison", "armour-and-evasion"]) {
        await page.goto(`/wiki/${slug}`);

        const toc = page.getByTestId("wiki-article-toc");
        await expect(toc).toBeVisible();

        const mobileCards = page.getByTestId("wiki-table-mobile-cards").first();
        await expect(mobileCards).toBeVisible();

        const table = page.locator("table").first();
        await expect(table).toBeHidden();

        // Toggle to horizontal table view
        const toggleBtn = page.getByTestId("wiki-table-view-toggle").first();
        await expect(toggleBtn).toBeVisible();
        await toggleBtn.click();
        await expect(table).toBeVisible();
        await expect(mobileCards).toBeHidden();

        // Verify page itself does not overflow horizontally even when wide table is shown inside overflow-x-auto
        const pageOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        );
        expect(pageOverflow).toBeLessThanOrEqual(1);

        // Toggle back to card view
        await toggleBtn.click();
        await expect(mobileCards).toBeVisible();
      }
    });
  }

  test("renders full desktop table cleanly at 1280px without crushed narrow columns", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/wiki/ignite-bleed-poison");

    await expect(page.getByTestId("wiki-table-mobile-cards").first()).toBeHidden();
    const table = page.locator("table").first();
    await expect(table).toBeVisible();

    const widths = await table
      .locator("th")
      .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().width)));
    expect(widths.length).toBeGreaterThanOrEqual(3);
    for (const w of widths) {
      expect(w).toBeGreaterThanOrEqual(60);
    }
  });

  test("renders planner mobile quick-nav and keeps zero overflow across primary mobile routes at 360px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });

    await page.goto("/passive-tree");
    await expect(page.getByTestId("mobile-planner-quick-nav")).toBeVisible();

    const routes = ["/passive-tree", "/search", "/mechanics", "/classes", "/classes/warrior"];
    for (const route of routes) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow, `Expected zero overflow on ${route}`).toBeLessThanOrEqual(1);
    }
  });

  test("renders Vaal Codex dual-column Home portal modules cleanly across 360px and 1280px", async ({
    page,
  }) => {
    for (const vp of [
      { width: 360, height: 800 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto("/");

      await expect(page.getByTestId("home-quick-nav")).toBeVisible();
      await expect(page.getByTestId("home-topic-grid")).toBeVisible();
      await expect(page.getByTestId("home-notice-board")).toBeVisible();
      await expect(page.getByTestId("home-hot-links")).toBeVisible();

      await page.getByTestId("home-category-tab-defences").click();
      await expect(page.getByTestId("home-article-card-energy-shield")).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBeLessThanOrEqual(1);
    }
  });
});
