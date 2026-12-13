import { expect, test } from "@playwright/test";

test.describe("T01 passive tree render benchmark (SVG vs Canvas 2D)", () => {
  test("measures 1600-node Canvas 2D vs SVG DOM performance and verifies interactions", async ({
    page,
  }, testInfo) => {
    await page.goto("/passive-tree/benchmark");
    await expect(page.getByText("示例压测数据（非真实游戏数据）")).toBeVisible();

    // Ensure no horizontal overflow
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

    // 1. Run 60-frame stress benchmark in Canvas 2D mode (default 1,600 nodes)
    await page.getByTestId("renderer-canvas2d").click();
    await page.getByTestId("run-bench").click();
    await expect(page.getByTestId("bench-status")).toHaveText("done", { timeout: 20_000 });

    const canvasRenderMs = await page.getByTestId("metric-render-ms").innerText();
    const canvasAvgMs = await page.getByTestId("metric-avg-frame-ms").innerText();
    const canvasFps = await page.getByTestId("metric-fps").innerText();
    const canvasDomNodes = Number(await page.getByTestId("metric-dom-nodes").innerText());
    const canvasHeap = await page.getByTestId("metric-heap-mb").innerText();

    expect(canvasDomNodes).toBeLessThanOrEqual(10);
    expect(Number.parseFloat(canvasFps)).toBeGreaterThan(0);

    // 2. Verify pointer drag pan updates viewport transform
    const viewportEl = page.getByTestId("benchmark-viewport");
    await viewportEl.scrollIntoViewIfNeeded();
    const box = await viewportEl.boundingBox();
    expect(box).not.toBeNull();
    const beforeTransform = await page.getByTestId("viewport-transform").innerText();
    if (box) {
      const startX = box.x + box.width / 2;
      const startY = box.y + Math.min(120, box.height / 3);
      await page.mouse.move(startX, startY);
      await page.mouse.down();
      await page.mouse.move(startX + 45, startY + 25, {
        steps: 4,
      });
      await page.mouse.up();
    }
    const afterTransform = await page.getByTestId("viewport-transform").innerText();
    expect(afterTransform).not.toBe(beforeTransform);

    // 3. Switch to SVG DOM mode on 1,600 nodes and run 60-frame stress benchmark
    await page.getByTestId("renderer-svg").click();
    await page.getByTestId("run-bench").click();
    await expect(page.getByTestId("bench-status")).toHaveText("done", { timeout: 30_000 });

    const svgRenderMs = await page.getByTestId("metric-render-ms").innerText();
    const svgAvgMs = await page.getByTestId("metric-avg-frame-ms").innerText();
    const svgFps = await page.getByTestId("metric-fps").innerText();
    const svgDomNodes = Number(await page.getByTestId("metric-dom-nodes").innerText());
    const svgHeap = await page.getByTestId("metric-heap-mb").innerText();

    expect(svgDomNodes).toBeGreaterThan(3000);
    expect(Number.parseFloat(svgFps)).toBeGreaterThan(0);

    console.log(
      `[T01:${testInfo.project.name}] Canvas2D -> render=${canvasRenderMs}, avg=${canvasAvgMs}, fps=${canvasFps}, domNodes=${canvasDomNodes}, heap=${canvasHeap}`
    );
    console.log(
      `[T01:${testInfo.project.name}] SVG      -> render=${svgRenderMs}, avg=${svgAvgMs}, fps=${svgFps}, domNodes=${svgDomNodes}, heap=${svgHeap}`
    );
  });
});
