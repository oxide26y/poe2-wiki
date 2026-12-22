import { expect, test, type Page } from "@playwright/test";

const ROUTES = [
  { path: "/", heading: "POE2 Wiki 知识库与规划器" },
  { path: "/search", heading: "全局搜索" },
  { path: "/mechanics", heading: "游戏机制百科" },
  { path: "/classes", heading: "职业与升华图鉴" },
  { path: "/classes/warrior", heading: "战士 (Warrior)" },
  { path: "/wiki/energy-shield", heading: "能量护盾" },
  { path: "/passive-tree", heading: "天赋树规划器（PoE2 1.0.0）" },
];

async function assertNoHorizontalOverflow(page: Page): Promise<void> {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
}

async function assertResponsiveNav(page: Page): Promise<void> {
  const viewport = page.viewportSize();
  expect(viewport).not.toBeNull();

  const mobileNav = page.locator('nav[aria-label="移动端底部导航"]');
  const desktopAside = page.locator('aside[aria-label="Web PC 侧边导航"]');

  if ((viewport?.width ?? 0) < 768) {
    await expect(mobileNav).toBeVisible();
    await expect(desktopAside).toBeHidden();
  } else {
    await expect(desktopAside).toBeVisible();
    await expect(mobileNav).toBeHidden();
  }
}

test.describe("POE2 Wiki v0.1.0 multi-viewport smoke suite", () => {
  for (const route of ROUTES) {
    test(`renders ${route.path} cleanly without horizontal overflow`, async ({ page }) => {
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);

      await expect(page.getByRole("heading", { level: 1, name: route.heading })).toBeVisible();
      await assertResponsiveNav(page);
      await assertNoHorizontalOverflow(page);
    });
  }

  test("navigates across visible nav links and verifies official PoE2 passive tree", async ({
    page,
  }) => {
    await page.goto("/");
    const viewport = page.viewportSize();
    const navSelector =
      (viewport?.width ?? 0) < 768
        ? 'nav[aria-label="移动端底部导航"]'
        : 'aside[aria-label="Web PC 侧边导航"]';
    const activeNav = page.locator(navSelector);

    await activeNav.getByRole("link", { name: "搜索" }).click();
    await expect(page).toHaveURL(/\/search$/);
    await expect(page.getByRole("heading", { level: 1, name: "全局搜索" })).toBeVisible();

    await activeNav.getByRole("link", { name: "机制" }).click();
    await expect(page).toHaveURL(/\/mechanics$/);
    await expect(page.getByRole("heading", { level: 1, name: "游戏机制百科" })).toBeVisible();

    await activeNav.getByRole("link", { name: "天赋树" }).click();
    await expect(page).toHaveURL(/\/passive-tree$/);
    await expect(page.getByTestId("official-data-badge")).toContainText(
      "已核实官方数据（PoE2 1.0.0）",
      {
        timeout: 15000,
      }
    );
    await expect(page.getByText("Zod 图数据校验通过")).toBeVisible();
    await assertNoHorizontalOverflow(page);
  });

  test("returns 404 on unknown route without horizontal overflow", async ({ page }) => {
    const response = await page.goto("/this-route-does-not-exist");
    expect(response?.status()).toBe(404);
    await assertNoHorizontalOverflow(page);
  });
});
