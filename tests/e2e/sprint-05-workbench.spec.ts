import { expect, test } from "@playwright/test";

test.describe("Web PC V1.0 Sprint 05 — Passive Tree & Planner Workbench (/design-system/sprint-05)", () => {
  test("renders workbench with zero overflow, interactive plan CRUD/visibility, tabs, budget disclaimer, and persistent favorites across viewports", async ({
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

    const response = await page.goto("/design-system/sprint-05", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors.filter((e) => !e.includes("/_next/hmr"))).toEqual([]);

    // Core structural anchors
    await expect(page.getByTestId("sprint-05-workbench")).toBeVisible();
    await expect(page.getByTestId("planner-header")).toBeVisible();
    await expect(page.getByTestId("route-sidebar")).toBeVisible();
    await expect(page.getByTestId("tree-canvas-stage")).toBeVisible();

    // Wait for official 4,481-node dataset to hydrate
    await expect(page.getByTestId("planner-header")).toContainText("4,481", { timeout: 15_000 });

    // Zero horizontal overflow
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    // Plan creation & visibility toggle
    const routeSidebar = page.getByTestId("route-sidebar");
    const planCards = routeSidebar.locator("article[data-plan-id]");
    const initialPlanCount = await planCards.count();
    expect(initialPlanCount).toBeGreaterThanOrEqual(2);

    await page.getByTestId("planner-header").getByRole("button", { name: "新建方案" }).click();
    await expect(planCards).toHaveCount(initialPlanCount + 1);

    const firstVisibilityCheckbox = planCards.first().getByRole("checkbox");
    await expect(firstVisibilityCheckbox).toBeChecked();
    await firstVisibilityCheckbox.click();
    await expect(firstVisibilityCheckbox).not.toBeChecked();
    await firstVisibilityCheckbox.click();
    await expect(firstVisibilityCheckbox).toBeChecked();

    // Tab switching: 天赋树 -> 路线对比 -> 预算构建
    const workbench = page.getByTestId("sprint-05-workbench");
    await workbench.getByRole("tab", { name: /路线对比/ }).click();
    await expect(page.getByTestId("route-comparison-table")).toBeVisible();
    await expect(page.getByTestId("route-comparison-table")).toContainText("分配天赋点数");

    await workbench.getByRole("tab", { name: /预算构建/ }).click();
    await expect(page.getByTestId("budget-overview")).toBeVisible();
    await expect(page.getByTestId("budget-overview")).toContainText("示例模板 · 非实时市价");

    // Verify zero horizontal overflow after tab switches
    const overflowAfterTabs = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflowAfterTabs).toBe(false);

    // Switch back to 天赋树 tab
    await workbench.getByRole("tab", { name: /天赋树/ }).click();
    await expect(page.getByTestId("tree-canvas-stage")).toBeVisible();

    // Favorites add, reload persistence, and remove
    const drawerTrigger = page.getByRole("button", { name: "收藏与构筑库" });
    const usesDrawer = await drawerTrigger.isVisible();

    async function getVisibleFavoritesPanel() {
      if (usesDrawer) {
        const dialog = page.getByRole("dialog", { name: "收藏与构筑库" });
        if (!(await dialog.isVisible())) {
          await drawerTrigger.click();
          await expect(dialog).toBeVisible();
        }
        return dialog.getByTestId("favorites-panel");
      }
      return page.getByTestId("favorites-panel").first();
    }

    const favPanel = await getVisibleFavoritesPanel();
    await expect(favPanel).toBeVisible();
    await expect(favPanel).toContainText("共 0 项收藏");

    // Add a favorite item
    await favPanel.getByRole("button", { name: "收藏当前" }).first().click();
    await expect(favPanel).toContainText("共 1 项收藏");

    // Reload and verify localStorage persistence
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByTestId("sprint-05-workbench")).toBeVisible();
    const favPanelAfterReload = await getVisibleFavoritesPanel();
    await expect(favPanelAfterReload).toContainText("共 1 项收藏");

    // Remove the favorite item and verify empty state returns
    await favPanelAfterReload
      .getByRole("button", { name: /移除收藏/ })
      .first()
      .click();
    await expect(favPanelAfterReload).toContainText("共 0 项收藏");
  });

  test("1024x768 Web PC compact breakpoint collapses favorites into Drawer with zero horizontal overflow", async ({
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

    await page.setViewportSize({ width: 1024, height: 768 });
    const response = await page.goto("/design-system/sprint-05", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors.filter((e) => !e.includes("/_next/hmr"))).toEqual([]);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    const drawerBtn = page.getByRole("button", { name: "收藏与构筑库" });
    await expect(drawerBtn).toBeVisible();
    await drawerBtn.click();

    const drawerDialog = page.getByRole("dialog", { name: "收藏与构筑库" });
    await expect(drawerDialog).toBeVisible();
    await expect(drawerDialog.getByTestId("favorites-panel")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(drawerDialog).toBeHidden();
  });
});
