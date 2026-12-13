import { expect, test } from "@playwright/test";

test.describe("v1.6.0 BD Skill Linker & Build Loop", () => {
  test("configures skill links, computes multiplier/Spirit, syncs share URL, persists in build library, and links from /skills", async ({
    page,
  }) => {
    // 1. Verify /skills -> planner deep link on active gem modal
    await page.goto("/skills?gem=arc");
    const sendToPlanner = page.getByTestId("send-gem-to-planner");
    await expect(sendToPlanner).toBeVisible();
    await expect(sendToPlanner).toHaveAttribute("href", "/passive-tree?links=arc");

    // 2. Open /passive-tree?dataset=sample and verify SkillLinkerPanel loads catalog
    await page.goto("/passive-tree?dataset=sample");
    await expect(page.getByTestId("skill-linker-panel")).toBeVisible();
    await expect(page.getByTestId("add-active-gem-arc")).toBeVisible({ timeout: 15000 });

    // 3. Add Arc + Zenith I (+20% multiplier) and Herald of Ice (30 Spirit)
    await page.getByTestId("add-active-gem-arc").click();
    await expect(page.getByTestId("skill-link-group-0")).toBeVisible();
    await expect(page.getByTestId("support-picker-0")).toBeVisible();

    await page.getByTestId("support-search-0").fill("Zenith");
    await page.getByTestId("add-support-0-zenith-support").click();
    await expect(page.getByTestId("skill-link-mult-0")).toContainText("120%");
    await expect(page.getByTestId("skill-link-mana-0")).toContainText("10 - 97");

    await page.getByTestId("add-active-gem-herald-of-ice").click();
    await expect(page.getByTestId("skill-link-group-1")).toBeVisible();
    await expect(page.getByTestId("skill-link-spirit-1")).toContainText("30");
    await expect(page.getByTestId("total-spirit-reservation")).toContainText("30");

    // 4. Sync share URL & verify full restoration across reload
    await page.getByTestId("copy-share-url-btn").click();
    await expect(page.getByTestId("share-url-status")).toContainText("links=");
    expect(new URL(page.url()).searchParams.get("links")).toBe("arc.zenith-support~herald-of-ice");

    await page.reload();
    await expect(page.getByTestId("skill-link-group-0")).toContainText("Arc");
    await expect(page.getByTestId("skill-link-mult-0")).toContainText("120%");
    await expect(page.getByTestId("skill-link-group-1")).toContainText("Herald of Ice");
    await expect(page.getByTestId("total-spirit-reservation")).toContainText("30");

    // 5. Save into local BD build library, remove a group, and restore via Load
    await page.getByTestId("build-name-input").fill("电弧连线测试BD");
    await page.getByTestId("save-build-btn").click();
    await expect(page.getByTestId("saved-builds-list")).toContainText("2 组连线");

    await page.getByTestId("remove-skill-link-1").click();
    await expect(page.getByTestId("total-spirit-reservation")).toContainText("0");

    await page.locator('[data-testid^="load-build-"]').first().click();
    await expect(page.getByTestId("skill-link-group-1")).toContainText("Herald of Ice");
    await expect(page.getByTestId("total-spirit-reservation")).toContainText("30");

    // Clean up saved test build & check horizontal overflow across current viewport
    await page.locator('[data-testid^="delete-build-"]').first().click();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
