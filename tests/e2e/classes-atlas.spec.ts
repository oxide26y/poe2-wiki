import { expect, test } from "@playwright/test";

test.describe("v1.3.0 Classes & Ascendancies Atlas (/classes)", () => {
  test("filters classes by primary attribute, opens Warrior detail, and deep-links to Titan ascendancy", async ({
    page,
  }) => {
    await page.goto("/classes");
    await expect(page.getByRole("heading", { level: 1, name: "职业与升华图鉴" })).toBeVisible();
    await expect(page.getByTestId("classes-count")).toContainText("12 / 12");

    await page.getByTestId("class-filter-STR").click();
    await expect(page.getByTestId("class-card-warrior")).toBeVisible();
    await expect(page.getByTestId("class-card-witch")).toBeHidden();

    await page.getByTestId("class-detail-link-warrior").click();
    await expect(page).toHaveURL(/\/classes\/warrior$/);
    await expect(page.getByRole("heading", { level: 1, name: "战士 (Warrior)" })).toBeVisible();
    await expect(page.getByTestId("ascendancy-card-Warrior1")).toContainText("Titan");
    await expect(page.getByTestId("ascendancy-card-Warrior2")).toContainText("Warbringer");
    await expect(page.getByTestId("ascendancy-card-Warrior3")).toContainText("Smith of Kitava");

    await page.getByTestId("open-asc-planner-Warrior1").click();
    await expect(page).toHaveURL(/\/passive-tree\?asc=Warrior1$/);
    await expect(page.getByTestId("canvas-transform")).toContainText("节点 17", {
      timeout: 15000,
    });

    const missingRes = await page.goto("/classes/unknown-class-id");
    expect(missingRes?.status()).toBe(404);

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
  });
});
