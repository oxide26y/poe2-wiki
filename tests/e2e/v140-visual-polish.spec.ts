import fs from "node:fs";
import { expect, test } from "@playwright/test";

const VIEWPORTS = [360, 390, 768, 1280, 1440] as const;

test.describe("v1.4.0 Web Visual Polish (/passive-tree)", () => {
  test("official PoE2 API exposes orbital arc edges, planner localizes attributes with EN toggle, and exports PNG build card", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    const officialRes = await page.request.get("/api/passive-tree/official");
    expect(officialRes.status()).toBe(200);
    const officialText = await officialRes.text();
    expect(officialText).toContain('"arc":');

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/passive-tree?dataset=official");

    // Wait for official 1.0.0 dataset to finish loading and show Chinese attribute labels
    await expect(page.getByTestId("toggle-attr-en")).toBeVisible({ timeout: 20000 });
    await expect(page.locator('label[for="weight-to_any_attribute"]')).toContainText(
      "任意属性（力量/敏捷/智力）"
    );

    // Toggle to raw English labels and back to Chinese
    await page.getByTestId("toggle-attr-en").click();
    await expect(page.locator('label[for="weight-to_any_attribute"]')).toContainText(
      "to any Attribute"
    );
    await page.getByTestId("toggle-attr-en").click();
    await expect(page.locator('label[for="weight-to_any_attribute"]')).toContainText(
      "任意属性（力量/敏捷/智力）"
    );

    // Pick a notable/keystone target so route attribute summary populates in Chinese
    const targetBtn = page.locator('[data-testid^="quick-target-"]').first();
    await targetBtn.click();
    await expect(page.getByTestId("attribute-summary-list")).toBeVisible({ timeout: 10000 });
    const summaryText = await page.getByTestId("attribute-summary-list").innerText();
    expect(summaryText).toMatch(/[\u4e00-\u9fff]/);

    // Export 1200x675 PNG build share card and assert valid PNG signature
    const downloadPromise = page.waitForEvent("download");
    await page.getByTestId("export-png-btn").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("poe2-build-card.png");

    const downloadedPath = await download.path();
    expect(downloadedPath).toBeTruthy();
    const pngBytes = fs.readFileSync(downloadedPath!);
    expect(pngBytes.length).toBeGreaterThan(5000);
    // Standard PNG 8-byte magic header: 89 50 4E 47 0D 0A 1A 0A
    expect(pngBytes.subarray(0, 8)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    );
    await expect(page.getByTestId("export-png-status")).toContainText("poe2-build-card.png");

    expect(pageErrors).toEqual([]);
  });

  for (const width of VIEWPORTS) {
    test(`maintains zero horizontal overflow at ${width}px viewport with export toolbar`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/passive-tree");
      await expect(page.getByTestId("export-png-btn")).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }
});
