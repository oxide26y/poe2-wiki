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
});
