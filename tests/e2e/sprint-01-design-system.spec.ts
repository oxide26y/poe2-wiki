import { expect, test } from "@playwright/test";

test.describe("Desktop V1.0 Sprint 01 — Design Tokens & Decorative System (/design-system/sprint-01)", () => {
  test("resolves Desktop V1.0 CSS tokens, renders all 8 decorative primitives, and prevents horizontal overflow", async ({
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

    const response = await page.goto("/design-system/sprint-01", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors.filter((e) => !e.includes("/_next/hmr"))).toEqual([]);

    await expect(
      page.getByRole("heading", { level: 1, name: "Foundations & Ornamental System UI Kit" })
    ).toBeVisible();

    const tokens = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      return {
        bgBase: style.getPropertyValue("--ds-bg-base").trim().toLowerCase(),
        goldPrimary: style.getPropertyValue("--ds-gold-primary").trim().toLowerCase(),
        routeA: style.getPropertyValue("--ds-route-a").trim().toLowerCase(),
        radiusSm: style.getPropertyValue("--ds-radius-sm").trim().toLowerCase(),
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      };
    });

    expect(tokens.bgBase).toBe("#080b10");
    expect(tokens.goldPrimary).toBe("#d4b780");
    expect(tokens.routeA).toBe("#61d8d6");
    expect(tokens.radiusSm).toBe("4px");
    expect(tokens.scrollWidth).toBeLessThanOrEqual(tokens.innerWidth);

    const testIds = [
      "tokens-colors-board",
      "tokens-typography-board",
      "tokens-scale-board",
      "dec-ornate-frame",
      "dec-corner-ornament",
      "dec-metal-divider",
      "dec-astral-emblem",
      "dec-surface-texture",
      "dec-gothic-background",
      "dec-magic-glow",
      "dec-artwork-overlay",
    ];

    for (const id of testIds) {
      await expect(page.getByTestId(id)).toBeVisible();
    }
  });
});
