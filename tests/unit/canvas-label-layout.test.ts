import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { AscendancyCatalog, PassiveNodeKind } from "@/domain/passive-tree";
import {
  computeCanvasLabelPlacements,
  truncateLabel,
} from "@/features/passive-tree/canvas-label-layout";

const ASCENDANCIES_PATH = path.resolve(process.cwd(), "data/ascendancies/poe2-1.0.0.json");

const TEST_RADII: Record<PassiveNodeKind, number> = {
  class_start: 12,
  keystone: 11,
  notable: 8.5,
  mastery: 8,
  jewel_socket: 7.5,
  small: 5.5,
};

function computeFit(
  nodes: AscendancyCatalog["ascendancies"][number]["graph"]["nodes"],
  w: number,
  h: number
) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const n of nodes) {
    if (n.position.x < minX) minX = n.position.x;
    if (n.position.x > maxX) maxX = n.position.x;
    if (n.position.y < minY) minY = n.position.y;
    if (n.position.y > maxY) maxY = n.position.y;
  }
  const zoom = Math.min(
    1.6,
    Math.max(0.06, Math.min((w - 96) / (maxX - minX), (h - 96) / (maxY - minY)))
  );
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;
  return {
    centerX: w / 2 - midX * zoom,
    centerY: h / 2 - midY * zoom,
    zoom,
  };
}

describe("Canvas screen-space label placement (Sorceress2 overlap fix)", () => {
  const catalog = JSON.parse(fs.readFileSync(ASCENDANCIES_PATH, "utf8")) as AscendancyCatalog;
  const sorceress2 = catalog.ascendancies.find((a) => a.ascendancyId === "Sorceress2")!;

  it("shows zero non-focus labels by default (showAllLabels=false) and shows full untruncated inspected/hovered labels", () => {
    const fit = computeFit(sorceress2.graph.nodes, 640, 420);
    const none = computeCanvasLabelPlacements({
      nodes: sorceress2.graph.nodes,
      viewportWidth: 640,
      viewportHeight: 420,
      ...fit,
      nodeRadii: TEST_RADII,
      startNodeId: "22147",
      targetNodeIds: new Set(["58747"]),
      routeNodeIds: new Set(["22147", "58747"]),
      inspectedNodeId: null,
      hoveredNodeId: null,
      showAllLabels: false,
      measureTextWidth: (text, size) => text.length * size * 0.58,
    });
    expect(none).toHaveLength(0);

    // Inspecting a long-named small node ("43128": "Skill Speed and Area of Effect") renders full untruncated text
    const inspectedOnly = computeCanvasLabelPlacements({
      nodes: sorceress2.graph.nodes,
      viewportWidth: 640,
      viewportHeight: 420,
      ...fit,
      nodeRadii: TEST_RADII,
      startNodeId: "22147",
      targetNodeIds: new Set(),
      routeNodeIds: new Set(),
      inspectedNodeId: "43128",
      hoveredNodeId: "58747",
      showAllLabels: false,
      measureTextWidth: (text, size) => text.length * size * 0.58,
    });
    expect(inspectedOnly.map((p) => p.nodeId).sort()).toEqual(["43128", "58747"]);
    const longLabel = inspectedOnly.find((p) => p.nodeId === "43128");
    expect(longLabel?.text).toBe("Skill Speed and Area of Effect");
  });

  it("prevents all pairwise bounding-box overlaps on Sorceress2 when showAllLabels=true and reveals small nodes only at >=1.8 zoom", () => {
    const fit = computeFit(sorceress2.graph.nodes, 640, 420);
    const defaultShowAll = computeCanvasLabelPlacements({
      nodes: sorceress2.graph.nodes,
      viewportWidth: 640,
      viewportHeight: 420,
      ...fit,
      nodeRadii: TEST_RADII,
      startNodeId: "22147",
      targetNodeIds: new Set(),
      routeNodeIds: new Set(),
      inspectedNodeId: "58747",
      hoveredNodeId: null,
      showAllLabels: true,
      measureTextWidth: (text, size) => text.length * size * 0.58,
    });

    // Should keep multiple notable/start labels without drawing unrelated small nodes at default fit zoom (< 1.8)
    expect(defaultShowAll.length).toBeGreaterThanOrEqual(4);
    const smallIds = new Set(
      sorceress2.graph.nodes.filter((n) => n.kind === "small").map((n) => n.id)
    );
    expect(defaultShowAll.some((p) => smallIds.has(p.nodeId))).toBe(false);

    // Pairwise zero-overlap check
    for (let i = 0; i < defaultShowAll.length; i += 1) {
      for (let j = i + 1; j < defaultShowAll.length; j += 1) {
        const a = defaultShowAll[i].rect;
        const b = defaultShowAll[j].rect;
        const overlaps =
          a.x < b.x + b.width &&
          a.x + a.width > b.x &&
          a.y < b.y + b.height &&
          a.y + a.height > b.y;
        expect(
          overlaps,
          `Labels ${defaultShowAll[i].nodeId} & ${defaultShowAll[j].nodeId} overlapped`
        ).toBe(false);
      }
    }

    // Zoomed in >= 1.8 reveals small nodes as space opens while still avoiding all overlaps
    const deepZoom = computeCanvasLabelPlacements({
      nodes: sorceress2.graph.nodes,
      viewportWidth: 1200,
      viewportHeight: 800,
      centerX: 600 - -579 * 2.2,
      centerY: 400 - -1480 * 2.2,
      zoom: 2.2,
      nodeRadii: TEST_RADII,
      startNodeId: "22147",
      targetNodeIds: new Set(),
      routeNodeIds: new Set(),
      inspectedNodeId: "58747",
      hoveredNodeId: null,
      showAllLabels: true,
      measureTextWidth: (text, size) => text.length * size * 0.58,
    });
    expect(deepZoom.some((p) => smallIds.has(p.nodeId))).toBe(true);
    for (let i = 0; i < deepZoom.length; i += 1) {
      for (let j = i + 1; j < deepZoom.length; j += 1) {
        const a = deepZoom[i].rect;
        const b = deepZoom[j].rect;
        const overlaps =
          a.x < b.x + b.width &&
          a.x + a.width > b.x &&
          a.y < b.y + b.height &&
          a.y + a.height > b.y;
        expect(overlaps).toBe(false);
      }
    }

    expect(truncateLabel("Footprints in the Sand")).toBe("Footprints in the…");
  });
});
