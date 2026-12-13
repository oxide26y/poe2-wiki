import { expect, test } from "@playwright/test";

test.describe("Real PoE2 1.0.0 passive tree planner verification", () => {
  test("loads official 4481-node PoE2 1.0.0 tree, searches Zealot's Oath, and plans connected route", async ({
    page,
  }) => {
    await page.goto("/passive-tree");

    // 1. Official verified dataset badge & node/edge counts render cleanly
    await expect(page.getByTestId("official-data-badge")).toContainText(
      "已核实官方数据（PoE2 1.0.0）",
      {
        timeout: 15000,
      }
    );
    await expect(page.getByTestId("canvas-transform")).toContainText("节点 4481 · 边 5181", {
      timeout: 15000,
    });
    await expect(page.getByTestId("official-disclaimer")).toContainText("Grinding Gear Games");

    // Zero horizontal overflow
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

    // 2. Search official keystone & target it from default Warrior class start
    const searchInput = page.getByTestId("node-search-input");
    await searchInput.fill("Zealot's Oath");
    const zealotResult = page.getByTestId("search-results").getByText("Zealot's Oath").first();
    await expect(zealotResult).toBeVisible();
    await zealotResult.click();

    await expect(page.getByTestId("inspected-node")).toContainText("Zealot's Oath");
    await page.getByTestId("toggle-inspected-target").click();

    await expect(page.getByTestId("route-status")).toHaveText("已连通");
    const points = Number(await page.getByTestId("allocated-points").innerText());
    expect(points).toBeGreaterThan(5);
  });
});
