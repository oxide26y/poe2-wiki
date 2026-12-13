import { expect, test } from "@playwright/test";

test.describe("Direction 2 passive tree enhancements (bilingual search, share URL, ascendancies)", () => {
  test("searches Zealot's Oath in Chinese, syncs & reloads share URL, and switches Titan ascendancy across viewports", async ({
    page,
  }) => {
    await page.goto("/passive-tree");
    await expect(page.getByTestId("official-data-badge")).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("ascendancy-panel")).toBeVisible({ timeout: 15000 });

    // 1. Bilingual search inside /passive-tree
    const searchInput = page.getByTestId("node-search-input");
    await searchInput.fill("狂热誓言");
    await expect(page.getByTestId("planner-search-synonyms")).toContainText("zealot's oath");
    const zealotHit = page.getByTestId("search-results").getByText("Zealot's Oath").first();
    await expect(zealotHit).toBeVisible();
    await zealotHit.click();

    await expect(page.getByTestId("inspected-node")).toContainText("Zealot's Oath");
    await page.getByTestId("toggle-inspected-target").click();
    await expect(page.getByTestId("route-status")).toHaveText("已连通");

    // 2. 1-click Share URL generation + reload restoration
    await page.getByTestId("copy-share-url-btn").click();
    await expect(page.getByTestId("share-url-status")).toBeVisible();
    await expect(page).toHaveURL(/targets=52/);

    const sharedUrl = page.url();
    await page.goto(sharedUrl);
    await expect(page.getByTestId("official-data-badge")).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("target-list")).toContainText("Zealot's Oath");
    await expect(page.getByTestId("route-status")).toHaveText("已连通");

    // 3. Switch to Warrior1 (Titan) ascendancy subtree, plan node, and return to main tree
    await page.getByTestId("ascendancy-select").selectOption("Warrior1");
    await expect(page.getByTestId("canvas-transform")).toContainText("节点 17");
    await expect(page.getByTestId("budget-input")).toHaveValue("8");

    await page.getByTestId("quick-target-30115").click();
    await expect(page.getByTestId("route-status")).toHaveText("已连通");

    await page.getByTestId("return-main-tree-btn").click();
    await expect(page.getByTestId("canvas-transform")).toContainText("节点 4481 · 边 5181");
    await expect(page.getByTestId("budget-input")).toHaveValue("40");

    // Zero horizontal overflow
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
  });
});
