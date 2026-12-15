import { expect, test } from "@playwright/test";

test.describe("Web PC V1.0 Sprint 04 — Homepage & Workbench (/design-system/sprint-04)", () => {
  test("renders HOME-001..010 with real repo stats, zero overflow, and interactive article tabs across viewports", async ({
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

    const response = await page.goto("/design-system/sprint-04", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors.filter((e) => !e.includes("/_next/hmr"))).toEqual([]);

    await expect(page.getByRole("heading", { level: 1, name: /流放之路 2 Wiki/ })).toBeVisible();

    for (let i = 1; i <= 10; i += 1) {
      const id = `home-${String(i).padStart(3, "0")}`;
      await expect(page.getByTestId(id).first()).toBeVisible();
    }

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    // Real verified repository statistics must appear on screen
    await expect(page.getByTestId("home-001")).toContainText("4,481");
    await expect(page.getByTestId("home-004")).toContainText("1,248");
    await expect(page.getByTestId("home-004")).toContainText("2,030");

    // DatabaseEntryCard SVG artworks render with non-zero bounding boxes
    const entryArtCount = await page.getByTestId("home-005").locator("img").count();
    expect(entryArtCount).toBe(3);
    for (let i = 0; i < entryArtCount; i += 1) {
      const box = await page.getByTestId("home-005").locator("img").nth(i).boundingBox();
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(60);
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(60);
    }

    // Interactive GameTabs filter real mechanism articles
    await expect(page.getByTestId("home-article-card-energy-shield")).toBeVisible();
    await expect(page.getByTestId("home-article-card-freeze")).toBeVisible();
    await page.getByRole("tab", { name: /防御体系/ }).click();
    await expect(page.getByTestId("home-article-card-energy-shield")).toBeVisible();
    await expect(page.getByTestId("home-article-card-freeze")).toBeHidden();

    // Header GlobalSearch accepts input cleanly
    const searchInput = page.locator("header").getByLabel("搜索 PoE2 资料");
    await searchInput.fill("能量护盾");
    await expect(searchInput).toHaveValue("能量护盾");
  });

  test("1024x768 Web PC compact breakpoint collapses homepage workbench bookmarks into Drawer with zero overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto("/design-system/sprint-04", { waitUntil: "networkidle" });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    const drawerBtn = page.getByRole("button", { name: "图鉴与工具收藏夹" });
    await expect(drawerBtn).toBeVisible();
    await drawerBtn.click();
    await expect(page.getByRole("dialog", { name: "图鉴与工具收藏夹" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "图鉴与工具收藏夹" })).toBeHidden();
  });
});
