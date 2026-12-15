import { expect, test } from "@playwright/test";

test.describe("Desktop V1.0 Sprint 02 — Basic Components UI Kit (/design-system/sprint-02)", () => {
  test("renders all 20 components cleanly and exercises keyboard & interactive states across viewports", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    const response = await page.goto("/design-system/sprint-02", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors.filter((e) => !e.includes("/_next/hmr"))).toEqual([]);

    await expect(
      page.getByRole("heading", { level: 1, name: "Basic Components UI Kit" })
    ).toBeVisible();

    for (let i = 1; i <= 20; i += 1) {
      const id = `ui-${String(i).padStart(3, "0")}`;
      await expect(page.getByTestId(id)).toBeVisible();
    }

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    // SearchInput clear & type
    await page.getByRole("button", { name: "清空搜索" }).click();
    await expect(page.getByTestId("ui-004")).toContainText("(空)");
    await page.getByPlaceholder("搜索技能、装备、天赋、机制、词缀...").fill("Spark");
    await expect(page.getByTestId("ui-004")).toContainText("Spark");

    // Select keyboard ArrowDown + Enter
    const selectTrigger = page.getByRole("combobox", { name: "职业起点选择" });
    await selectTrigger.focus();
    await selectTrigger.press("ArrowDown");
    await selectTrigger.press("ArrowDown");
    await selectTrigger.press("Enter");
    await expect(page.getByTestId("ui-005")).toContainText("witch");

    // Checkbox toggle
    const routeACheckbox = page.getByRole("checkbox", { name: /显示方案 A 路线/ });
    await expect(routeACheckbox).toBeChecked();
    await routeACheckbox.click();
    await expect(routeACheckbox).not.toBeChecked();

    // RadioGroup switch
    await page.getByRole("radio", { name: /BFS 最少跳数/ }).click();
    await expect(page.getByRole("radio", { name: /BFS 最少跳数/ })).toBeChecked();

    // GameTabs click & ArrowRight keyboard navigation
    const treeTab = page.getByRole("tab", { name: "天赋树" });
    await treeTab.focus();
    await treeTab.press("ArrowRight");
    await expect(page.getByRole("tab", { name: /路线对比/ })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    await expect(page.getByTestId("ui-008")).toContainText("方案 A vs 方案 B");

    // Dialog open & Escape close
    await page.getByRole("button", { name: "打开 Dialog 弹窗" }).click();
    await expect(page.getByRole("dialog", { name: "导入天赋树构筑 JSON" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "导入天赋树构筑 JSON" })).toBeHidden();

    // Drawer open & close
    await page.getByRole("button", { name: "打开 Drawer 收藏抽屉" }).click();
    await expect(page.getByRole("dialog", { name: /我的收藏/ })).toBeVisible();
    await page.getByRole("button", { name: "关闭抽屉" }).click();
    await expect(page.getByRole("dialog", { name: /我的收藏/ })).toBeHidden();

    // DropdownMenu open & select
    await page.getByRole("button", { name: "导入 / 导出" }).click();
    await page.getByRole("menuitem", { name: "导出构筑 JSON" }).click();
    await expect(page.getByTestId("menu-status")).toContainText("已触发：导出构筑 JSON");

    // Toast trigger & dismiss
    await page.getByRole("button", { name: "触发右上/右下悬浮 Toast" }).click();
    await expect(page.getByText("已触发检索演示")).toBeVisible();
    await page.getByRole("button", { name: "关闭通知" }).click();
    await expect(page.getByText("已触发检索演示")).toBeHidden();
  });
});
