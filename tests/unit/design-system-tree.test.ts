import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  CanvasToolbar,
  MINI_MAP_HEIGHT,
  MINI_MAP_WIDTH,
  MiniMap,
  ROUTE_SLOT_TOKEN_VAR,
  TreeCanvasStage,
  resolveDsCanvasColor,
} from "@/design-system/tree";
import type { PassiveTreeGraph } from "@/domain/passive-tree";

const ROOT = process.cwd();
const TREE_DIR = path.join(ROOT, "src", "design-system", "tree");

function loadSampleGraph(): PassiveTreeGraph {
  const raw = fs.readFileSync(path.resolve(ROOT, "data/passive-tree/sample-graph.json"), "utf8");
  return JSON.parse(raw) as PassiveTreeGraph;
}

describe("Desktop Design System V1.0 — Passive Tree Canvas System (TREE-001..012)", () => {
  it("exports TreeCanvasStage, CanvasToolbar, MiniMap, and token helpers from @/design-system/tree", () => {
    expect(TreeCanvasStage).toBeDefined();
    expect(CanvasToolbar).toBeDefined();
    expect(MiniMap).toBeDefined();
    expect(MINI_MAP_WIDTH).toBe(132);
    expect(MINI_MAP_HEIGHT).toBe(96);
    expect(ROUTE_SLOT_TOKEN_VAR).toEqual({
      a: "--ds-route-a",
      b: "--ds-route-b",
      c: "--ds-route-c",
      d: "--ds-route-d",
    });
    expect(resolveDsCanvasColor(null, "--ds-gold-primary")).toBe("#D4B780");
    expect(resolveDsCanvasColor(null, "--ds-bg-base")).toBe("#080B10");
  });

  it("uses HTML5 Canvas 2D + --ds-* tokens with zero legacy hex colors and zero pixi.js", () => {
    const expectedFiles = [
      "canvas-toolbar.tsx",
      "mini-map.tsx",
      "tree-canvas-stage.tsx",
      "index.ts",
    ];

    for (const file of expectedFiles) {
      const fullPath = path.join(TREE_DIR, file);
      expect(fs.existsSync(fullPath)).toBe(true);
      const src = fs.readFileSync(fullPath, "utf8");
      expect(src).not.toMatch(/#111112|#1e1e24|#d3bc8e/i);
      expect(src).not.toMatch(/pixi\.js|PIXI\./i);
    }

    const stageSrc = fs.readFileSync(path.join(TREE_DIR, "tree-canvas-stage.tsx"), "utf8");
    expect(stageSrc).toContain("--ds-bg-base");
    expect(stageSrc).toContain("--ds-gold-border");
    expect(stageSrc).toContain("drawPassiveEdgePath");
    expect(stageSrc).toContain("@/features/passive-tree/canvas-edge-draw");
    expect(stageSrc).toContain('getContext("2d")');

    const toolbarSrc = fs.readFileSync(path.join(TREE_DIR, "canvas-toolbar.tsx"), "utf8");
    expect(toolbarSrc).toContain("IconButton");
    expect(toolbarSrc).toContain("Tooltip");
    expect(toolbarSrc).toContain("aria-label");

    const miniMapSrc = fs.readFileSync(path.join(TREE_DIR, "mini-map.tsx"), "utf8");
    expect(miniMapSrc).toContain("--ds-route-a");
    expect(miniMapSrc).toContain("--ds-route-b");
    expect(miniMapSrc).toContain("--ds-route-c");
    expect(miniMapSrc).toContain("--ds-route-d");
    expect(miniMapSrc).toContain("132");
    expect(miniMapSrc).toContain("96");

    const pkg = fs.readFileSync(path.join(ROOT, "package.json"), "utf8");
    expect(pkg).not.toMatch(/pixi\.js/i);
  });

  it("renders CanvasToolbar with accessible IconButtons and clamped 0.25x–4.00x zoom readout", () => {
    const htmlLow = renderToStaticMarkup(
      React.createElement(CanvasToolbar, {
        zoom: 0.1,
        hasRoutes: true,
        onZoomIn: () => {},
        onZoomOut: () => {},
        onResetView: () => {},
        onFitRoutes: () => {},
        onToggleLabels: () => {},
        onToggleFullscreen: () => {},
      })
    );

    expect(htmlLow).toContain('aria-label="放大画布"');
    expect(htmlLow).toContain('aria-label="缩小画布"');
    expect(htmlLow).toContain('aria-label="重置视角"');
    expect(htmlLow).toContain('aria-label="适配路线视角"');
    expect(htmlLow).toContain('aria-label="显示节点标签"');
    expect(htmlLow).toContain('aria-label="全屏画布"');
    expect(htmlLow).toContain("0.25x");

    const htmlHigh = renderToStaticMarkup(
      React.createElement(CanvasToolbar, {
        zoom: 8,
        showLabels: true,
        isFullscreen: true,
        onZoomIn: () => {},
        onZoomOut: () => {},
        onResetView: () => {},
        onToggleLabels: () => {},
        onToggleFullscreen: () => {},
      })
    );
    expect(htmlHigh).toContain("4.00x");
    expect(htmlHigh).toContain('aria-label="隐藏节点标签"');
    expect(htmlHigh).toContain('aria-label="退出全屏"');
  });

  it("renders MiniMap at 132x96px and TreeCanvasStage with --ds-route-a..d overlays", () => {
    const sample = loadSampleGraph();

    const miniMapHtml = renderToStaticMarkup(
      React.createElement(MiniMap, {
        graph: sample,
        transform: { x: 0, y: 0, zoom: 1 },
        viewportWidth: 720,
        viewportHeight: 520,
        routes: [
          { id: "r-a", slot: "a", nodeIds: ["n_start_a", "n_notable_1"] },
          { id: "r-b", slot: "b", nodeIds: ["n_start_a", "n_notable_2"] },
        ],
        onRecenter: () => {},
      })
    );
    expect(miniMapHtml).toContain('data-testid="tree-mini-map"');
    expect(miniMapHtml).toContain("width:132px");
    expect(miniMapHtml).toContain("height:96px");

    const stageHtml = renderToStaticMarkup(
      React.createElement(TreeCanvasStage, {
        graph: sample,
        startNodeId: "n_start_a",
        targetNodeIds: ["n_notable_1", "n_notable_3"],
        routes: [
          { id: "r-a", label: "冰霜暴击流", slot: "a", nodeIds: ["n_start_a", "n_notable_1"] },
          { id: "r-b", label: "闪电穿刺流", slot: "b", nodeIds: ["n_start_a", "n_notable_2"] },
          { id: "r-c", label: "防御过渡", slot: "c", nodeIds: ["n_start_a", "n_notable_3"] },
          { id: "r-d", label: "备用路线", slot: "d", nodeIds: ["n_start_a"] },
        ],
      })
    );

    expect(stageHtml).toContain('data-testid="tree-canvas-stage"');
    expect(stageHtml).toContain('data-testid="tree-canvas-viewport"');
    expect(stageHtml).toContain('data-testid="tree-canvas-toolbar"');
    expect(stageHtml).toContain('data-testid="tree-mini-map"');
    expect(stageHtml).toContain("var(--ds-route-a)");
    expect(stageHtml).toContain("var(--ds-route-b)");
    expect(stageHtml).toContain("var(--ds-route-c)");
    expect(stageHtml).toContain("var(--ds-route-d)");
    expect(stageHtml).toContain("节点 10");
  });
});
