import { expect, test } from "@playwright/test";

test.describe("S1 interactive passive tree planner prototype", () => {
  test("supports search, class start/targets, budget/weights, and JSON import validation", async ({
    page,
  }) => {
    await page.goto("/passive-tree?dataset=sample");

    // 1. Sample badge & zero horizontal overflow
    await expect(page.getByText("示例数据（非真实游戏数据）", { exact: true })).toBeVisible();
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

    // 2. T03: Search & locate node + empty state
    const searchInput = page.getByTestId("node-search-input");
    await searchInput.fill("基石");
    await page.getByTestId("search-results").getByText("示例基石节点").click();
    await expect(page.getByTestId("inspected-node")).toContainText("n_keystone_center");

    await searchInput.fill("不存在的词条xyz");
    await expect(page.getByTestId("search-empty")).toHaveText("未找到匹配的节点");
    await searchInput.fill("");

    // 3. T04 + A02: Multi-target selection, class start switch, reset
    await page.getByTestId("quick-target-n_notable_1").click();
    await page.getByTestId("quick-target-n_notable_3").click();
    await expect(page.getByTestId("route-status")).toHaveText("已连通");
    const pointsBeforeSwitch = Number(await page.getByTestId("allocated-points").innerText());
    expect(pointsBeforeSwitch).toBeGreaterThan(0);

    await page.getByTestId("class-start-select").selectOption("sample_arcanist");
    await expect(page.getByTestId("route-status")).toHaveText("已连通");

    await page.getByTestId("reset-targets").click();
    await expect(page.getByTestId("target-list")).toContainText("尚未添加目标节点");
    await expect(page.getByTestId("route-status")).toHaveText("请选择目标节点");

    // 4. A03: Point budget alert & benefit weight scoring
    await page.getByTestId("quick-target-n_notable_1").click();
    await page.getByTestId("quick-target-n_notable_3").click();
    await page.getByTestId("budget-input").fill("2");
    await expect(page.getByTestId("over-budget-alert")).toBeVisible();

    await page.getByTestId("budget-input").fill("12");
    await expect(page.getByTestId("over-budget-alert")).toBeHidden();

    await page.getByTestId("weight-input-sample_attr_a").fill("2");
    const benefitScore = Number(await page.getByTestId("benefit-score").innerText());
    expect(benefitScore).toBeGreaterThan(0);

    // 5. D05: Invalid JSON import error + valid JSON with unreachable target
    const fileInput = page.getByTestId("json-file-input");

    const invalidGraphPayload = {
      metadata: {
        schemaVersion: "1.0.0",
        gameVersion: "SAMPLE-UNVERIFIED",
        dataRevision: 1,
        updatedAt: "2026-12-13",
        status: "sample",
        isSample: true,
        sources: [{ name: "Invalid Import Test" }],
      },
      classStarts: [{ classId: "c1", name: "C1", startNodeId: "n1" }],
      nodes: [
        {
          id: "n1",
          name: "N1",
          kind: "class_start",
          position: { x: 0, y: 0 },
          cost: 0,
          attributes: [],
          tags: [],
        },
        {
          id: "n1",
          name: "Dup",
          kind: "small",
          position: { x: 10, y: 0 },
          cost: 1,
          attributes: [],
          tags: [],
        },
      ],
      edges: [{ from: "n1", to: "missing_node", bidirectional: true, weight: 1 }],
    };

    await fileInput.setInputFiles({
      name: "invalid-tree.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(invalidGraphPayload), "utf8"),
    });
    await expect(page.getByTestId("import-error")).toContainText("DUPLICATE_NODE_ID");
    await expect(page.getByTestId("import-error")).toContainText("DANGLING_EDGE");

    const unreachableGraphPayload = {
      metadata: {
        schemaVersion: "1.0.0",
        gameVersion: "SAMPLE-UNVERIFIED",
        dataRevision: 1,
        updatedAt: "2026-12-13",
        status: "sample",
        isSample: true,
        sources: [{ name: "Custom Unreachable Test" }],
      },
      classStarts: [{ classId: "c1", name: "自定义起点", startNodeId: "s1" }],
      nodes: [
        {
          id: "s1",
          name: "自定义起点",
          kind: "class_start",
          position: { x: 0, y: 0 },
          cost: 0,
          attributes: [],
          tags: [],
        },
        {
          id: "n_ok",
          name: "可达节点",
          kind: "notable",
          position: { x: 100, y: 0 },
          cost: 1,
          attributes: [],
          tags: [],
        },
        {
          id: "isolated_notable",
          name: "孤立节点",
          kind: "notable",
          position: { x: 200, y: 120 },
          cost: 1,
          attributes: [],
          tags: [],
        },
      ],
      edges: [{ from: "s1", to: "n_ok", bidirectional: true, weight: 1 }],
    };

    await fileInput.setInputFiles({
      name: "custom-unreachable.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(unreachableGraphPayload), "utf8"),
    });
    await expect(page.getByTestId("import-success")).toContainText("custom-unreachable.json");

    await page.getByTestId("quick-target-isolated_notable").click();
    await expect(page.getByTestId("route-status")).toHaveText("不可达");
    await expect(page.getByTestId("unreachable-alert")).toContainText("isolated_notable");
  });
});
