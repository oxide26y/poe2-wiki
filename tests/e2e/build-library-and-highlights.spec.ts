import { expect, test } from "@playwright/test";

test.describe("v1.2.0 Build Library & Canvas Cluster Highlighting", () => {
  test("highlights keystone & search clusters, saves/reloads/compares/deletes local BD builds", async ({
    page,
  }) => {
    await page.goto("/passive-tree");
    await expect(page.getByTestId("official-data-badge")).toBeVisible({ timeout: 15000 });

    // 1. Cluster highlights
    await page.getByTestId("highlight-mode-keystone").click();
    await expect(page.getByTestId("highlight-match-count")).toContainText("已高亮");

    await page.getByTestId("highlight-chip-护盾").click();
    await expect(page.getByTestId("highlight-match-count")).toContainText("已高亮");
    await page.getByTestId("highlight-mode-none").click();

    // 2. Select target node 52 (Zealot's Oath) & save to localStorage build library
    await page.getByTestId("node-search-input").fill("狂热誓言");
    await page.getByTestId("search-results").getByText("Zealot's Oath").first().click();
    await page.getByTestId("toggle-inspected-target").click();
    await expect(page.getByTestId("route-status")).toHaveText("已连通");

    await page.getByTestId("build-name-input").fill("泰坦护盾方案");
    await page.getByTestId("save-build-btn").click();
    await expect(page.getByTestId("saved-builds-list")).toContainText("泰坦护盾方案");

    // 3. Reload page and verify localStorage persistence + load + A04 compare + delete
    await page.reload();
    await expect(page.getByTestId("official-data-badge")).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("saved-builds-list")).toContainText("泰坦护盾方案");

    const loadBtn = page.locator('[data-testid^="load-build-"]').first();
    await loadBtn.click();
    await expect(page.getByTestId("target-list")).toContainText("Zealot's Oath");
    await expect(page.getByTestId("route-status")).toHaveText("已连通");

    const compareBtn = page.locator('[data-testid^="compare-build-"]').first();
    await compareBtn.click();
    await expect(page.getByTestId("build-library-status")).toContainText("对比基线");

    const deleteBtn = page.locator('[data-testid^="delete-build-"]').first();
    await deleteBtn.click();
    await expect(page.getByTestId("saved-builds-list")).not.toContainText("泰坦护盾方案");

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
  });
});
