import { expect, test } from "@playwright/test";

test.describe("M02 canvas touch & pointer gesture hardening", () => {
  test("prevents accidental node selection during pan or two-finger pinch zoom", async ({
    page,
  }) => {
    await page.goto("/passive-tree?dataset=sample");

    const viewportEl = page.getByTestId("passive-tree-canvas-viewport");
    await viewportEl.scrollIntoViewIfNeeded();
    const box = await viewportEl.boundingBox();
    expect(box).not.toBeNull();

    // 1. Accessible button sizing & zoom toolbar controls
    const zoomInBtn = page.getByTestId("zoom-in");
    const zoomBtnBox = await zoomInBtn.boundingBox();
    expect(zoomBtnBox?.height ?? 0).toBeGreaterThanOrEqual(34);

    const beforeToolbarZoom = await page.getByTestId("canvas-transform").innerText();
    await zoomInBtn.click();
    const afterZoomIn = await page.getByTestId("canvas-transform").innerText();
    expect(afterZoomIn).not.toBe(beforeToolbarZoom);

    await page.getByTestId("zoom-out").click();
    await page.getByTestId("zoom-reset").click();

    // 2. Single-pointer drag updates pan without changing inspected-node
    const initialInspected = await page.getByTestId("inspected-node").textContent();
    const beforePan = await page.getByTestId("canvas-transform").innerText();
    if (box) {
      const startX = box.x + box.width / 2;
      const startY = box.y + Math.min(130, box.height / 3);
      await page.mouse.move(startX, startY);
      await page.mouse.down();
      await page.mouse.move(startX + 40, startY + 25, { steps: 5 });
      await page.mouse.up();
    }
    const afterPan = await page.getByTestId("canvas-transform").innerText();
    expect(afterPan).not.toBe(beforePan);
    await expect(page.getByTestId("inspected-node")).toHaveText(initialInspected ?? "");

    // 3. Synthetic multi-pointer pinch sequence updates zoom & suppresses tap selection
    const beforePinch = await page.getByTestId("canvas-transform").innerText();
    await viewportEl.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const fire = (type: string, pointerId: number, x: number, y: number) => {
        el.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId,
            pointerType: "touch",
            clientX: x,
            clientY: y,
            isPrimary: pointerId === 1,
          })
        );
      };

      fire("pointerdown", 1, cx - 25, cy);
      fire("pointerdown", 2, cx + 25, cy);
      fire("pointermove", 1, cx - 60, cy);
      fire("pointermove", 2, cx + 60, cy);
      fire("pointerup", 1, cx - 60, cy);
      fire("pointerup", 2, cx + 60, cy);
    });

    const afterPinch = await page.getByTestId("canvas-transform").innerText();
    expect(afterPinch).not.toBe(beforePinch);
    await expect(page.getByTestId("inspected-node")).toHaveText(initialInspected ?? "");
  });

  test("zooms passive tree canvas with mouse wheel without scrolling the outer page and supports fullscreen toggle", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/passive-tree?dataset=sample");

    const viewportEl = page.getByTestId("passive-tree-canvas-viewport");
    await viewportEl.scrollIntoViewIfNeeded();
    // Position scroll midpoint inside scrollable range so both upward and downward wheel events would scroll if unblocked
    await page.evaluate(() => window.scrollTo(0, 120));
    const box = await viewportEl.boundingBox();
    expect(box).not.toBeNull();

    const initialScrollY = await page.evaluate(() => window.scrollY);
    expect(initialScrollY).toBeGreaterThan(0);
    const beforeWheel = await page.getByTestId("canvas-transform").innerText();

    // Hover inside canvas and wheel down & up repeatedly (testing both zoom directions & limit clamping)
    await page.mouse.move(box!.x + box!.width * 0.65, box!.y + box!.height * 0.4);
    for (let i = 0; i < 6; i++) {
      await page.mouse.wheel(0, -120);
    }
    const afterZoomInWheel = await page.getByTestId("canvas-transform").innerText();
    expect(afterZoomInWheel).not.toBe(beforeWheel);
    expect(await page.evaluate(() => window.scrollY)).toBe(initialScrollY);

    for (let i = 0; i < 20; i++) {
      await page.mouse.wheel(0, 120);
    }
    const afterZoomOutWheel = await page.getByTestId("canvas-transform").innerText();
    expect(afterZoomOutWheel).not.toBe(afterZoomInWheel);
    expect(await page.evaluate(() => window.scrollY)).toBe(initialScrollY);

    // Fullscreen expand & Escape to collapse
    const fullscreenBtn = page.getByTestId("toggle-canvas-fullscreen");
    await fullscreenBtn.click();
    await expect(page.getByTestId("passive-tree-fullscreen-shell")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("passive-tree-fullscreen-shell")).toHaveCount(0);
  });

  test("defaults canvas labels to focus/hover-only on Sorceress2 ascendancy and toggles permanent labels cleanly", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/passive-tree?asc=Sorceress2&node=58747");
    await expect(page.getByTestId("official-data-badge")).toBeVisible({ timeout: 15000 });
    const labelToggle = page.getByTestId("toggle-canvas-labels");
    await expect(labelToggle).toBeVisible();
    await expect(labelToggle).toHaveAttribute("aria-pressed", "false");
    await expect(labelToggle).toContainText("显示节点标签");

    await labelToggle.click();
    await expect(labelToggle).toHaveAttribute("aria-pressed", "true");
    await expect(labelToggle).toContainText("隐藏常驻标签");

    await labelToggle.click();
    await expect(labelToggle).toHaveAttribute("aria-pressed", "false");
    expect(pageErrors).toEqual([]);
  });
});
