import fs from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.describe("G04 integrated S2 E2E acceptance (search, compare, export/import round-trip, errors)", () => {
  test("completes full planner lifecycle with D06->D05 round-trip across viewports", async ({
    page,
  }) => {
    await page.goto("/passive-tree?dataset=sample");
    await expect(page.getByText("示例数据（非真实游戏数据）", { exact: true })).toBeVisible();

    // 1. Search & locate (T03)
    const searchInput = page.getByTestId("node-search-input");
    await searchInput.fill("基石");
    await page.getByTestId("search-results").getByText("示例基石节点").click();
    await expect(page.getByTestId("inspected-node")).toContainText("n_keystone_center");

    await searchInput.fill("不存在的词条xyz");
    await expect(page.getByTestId("search-empty")).toHaveText("未找到匹配的节点");
    await searchInput.fill("");

    // 2. Multi-target selection + budget + weights (T04/A02/A03)
    await page.getByTestId("quick-target-n_notable_1").click();
    await page.getByTestId("quick-target-n_notable_3").click();
    await expect(page.getByTestId("route-status")).toHaveText("已连通");

    await page.getByTestId("budget-input").fill("3");
    await expect(page.getByTestId("over-budget-alert")).toBeVisible();
    await page.getByTestId("budget-input").fill("10");
    await expect(page.getByTestId("over-budget-alert")).toBeHidden();

    // 3. Route comparison panel & snapshot baseline (A04)
    await expect(page.getByTestId("route-compare-panel")).toBeVisible();
    await page.getByTestId("save-compare-baseline").click();
    await page.getByTestId("quick-target-n_notable_2").click();
    await page.getByTestId("weight-input-sample_attr_c").fill("2");
    await expect(page.getByTestId("compare-points-delta")).toContainText("→");
    await page.getByTestId("preview-route-a").click();
    await page.getByTestId("preview-route-b").click();

    const expectedPoints = await page.getByTestId("allocated-points").innerText();
    const expectedBenefit = await page.getByTestId("benefit-score").innerText();

    // 4. D06 JSON Export -> Reset -> D05 Round-Trip Import
    const downloadPromise = page.waitForEvent("download");
    await page.getByTestId("export-json-btn").click();
    const download = await downloadPromise;
    await expect(page.getByTestId("export-status")).toContainText("poe2-passive-plan.json");

    const downloadedPath = await download.path();
    expect(downloadedPath).not.toBeNull();
    const exportedJsonText = await fs.readFile(downloadedPath!, "utf8");
    const parsedBundle = JSON.parse(exportedJsonText) as {
      exportVersion: string;
      planConfig: { targetNodeIds: string[]; pointBudget: number };
    };
    expect(parsedBundle.exportVersion).toBe("1.0.0");
    expect(parsedBundle.planConfig.targetNodeIds).toEqual([
      "n_notable_1",
      "n_notable_3",
      "n_notable_2",
    ]);

    // Clear current targets, then re-import exported bundle
    await page.getByTestId("reset-targets").click();
    await expect(page.getByTestId("route-status")).toHaveText("请选择目标节点");

    const fileInput = page.getByTestId("json-file-input");
    await fileInput.setInputFiles({
      name: "poe2-passive-plan.json",
      mimeType: "application/json",
      buffer: Buffer.from(exportedJsonText, "utf8"),
    });

    await expect(page.getByTestId("import-success")).toContainText("已导入并还原规划方案");
    await expect(page.getByTestId("route-status")).toHaveText("已连通");
    await expect(page.getByTestId("allocated-points")).toHaveText(expectedPoints);
    await expect(page.getByTestId("benefit-score")).toHaveText(expectedBenefit);

    // 5. Verify no horizontal overflow at end of full interaction
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
  });
});
