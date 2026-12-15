import { expect, test } from "@playwright/test";

test.describe("Web PC V1.0 Sprint 03 — Layout Shell & Workbench (/design-system/sprint-03)", () => {
  test("renders LAYOUT-001..010 with zero overflow and interactive sidebar/search/drawer across viewports", async ({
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

    const response = await page.goto("/design-system/sprint-03", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors.filter((e) => !e.includes("/_next/hmr"))).toEqual([]);

    await expect(
      page.getByRole("heading", { level: 1, name: "Web PC Layout Shell & Workbench Grid" })
    ).toBeVisible();

    for (let i = 1; i <= 10; i += 1) {
      const id = `layout-${String(i).padStart(3, "0")}`;
      await expect(page.getByTestId(id)).toBeVisible();
    }

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    const viewportWidth = page.viewportSize()?.width ?? 1280;
    const sidebar = page.getByLabel("Web PC 侧边导航");
    const mobileNav = page.getByTestId("layout-001").getByLabel("移动端底部导航");

    if (viewportWidth >= 768) {
      await expect(sidebar).toBeVisible();
      await expect(
        sidebar.getByRole("navigation", { name: "主导航路由" }).getByRole("link")
      ).toHaveCount(7);
      await expect(mobileNav).toBeHidden();

      // Toggle compact sidebar (144px -> 64px -> 144px)
      await page.getByRole("button", { name: "收起侧边导航" }).click();
      await expect(sidebar).toHaveAttribute("data-compact", "true");
      await page.getByRole("button", { name: "展开侧边导航" }).click();
      await expect(sidebar).toHaveAttribute("data-compact", "false");
    } else {
      await expect(sidebar).toBeHidden();
      await expect(mobileNav).toBeVisible();
      await expect(mobileNav.getByRole("link")).toHaveCount(7);
    }

    // GlobalSearch submit updates telemetry
    const headerSearch = page
      .getByTestId("layout-001")
      .locator("header")
      .getByLabel("搜索 PoE2 资料");
    await headerSearch.fill("Monk");
    await headerSearch.press("Enter");
    await expect(page.getByTestId("layout-telemetry")).toContainText("/search?q=Monk");

    // Keyboard resize ResizablePanel on >= 1024px
    if (viewportWidth >= 1024) {
      const separator = page.getByRole("separator", { name: /调整属性增量分析宽度/ });
      await separator.focus();
      await separator.press("ArrowLeft");
      await expect(page.getByTestId("layout-telemetry")).toContainText("260px");
    }

    // Drawer opens for Favorites below 1280px (or via top button on any viewport)
    await page.getByRole("button", { name: "打开收藏 Drawer" }).click();
    await expect(page.getByRole("dialog", { name: "收藏与构筑库" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "收藏与构筑库" })).toBeHidden();
  });

  test("1024x768 Web PC compact breakpoint collapses favorites into Drawer with zero horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto("/design-system/sprint-03", { waitUntil: "networkidle" });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    await expect(page.getByLabel("Web PC 侧边导航")).toBeVisible();
    await expect(page.getByRole("button", { name: "收藏与构筑库" })).toBeVisible();
    await page.getByRole("button", { name: "收藏与构筑库" }).click();
    await expect(page.getByRole("dialog", { name: "收藏与构筑库" })).toBeVisible();
  });
});
