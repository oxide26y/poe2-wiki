import {
  localizeAttributeLabel,
  type PassiveEdgeArc,
  type PassiveTreeGraph,
  type RoutePlanResult,
} from "@/domain/passive-tree";
import { drawPassiveEdgePath } from "./canvas-edge-draw";

export const BUILD_CARD_WIDTH = 1200;
export const BUILD_CARD_HEIGHT = 675;

export interface BuildCardSkillLinkSummary {
  activeLabel: string;
  supportLabels: string[];
  costMultiplierPct: number;
  spiritReservation: number;
}

export interface BuildCardRenderInput {
  graph: PassiveTreeGraph;
  route: RoutePlanResult;
  datasetLabel: string;
  startNodeId: string;
  targetNodeIds: string[];
  showRawAttributeLabels?: boolean;
  skillLinkSummaries?: BuildCardSkillLinkSummary[];
  totalSpiritReservation?: number;
}

function canonicalEdgeKey(a: string, b: string): string {
  return a < b ? `${a}\0${b}` : `${b}\0${a}`;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
): void {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) {
    return text;
  }
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}...`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}...`;
}

/**
 * Render a 1200x675 PoE2 Passive Tree build summary card into `canvas`.
 */
export function renderBuildCardToCanvas(
  canvas: HTMLCanvasElement,
  input: BuildCardRenderInput
): void {
  canvas.width = BUILD_CARD_WIDTH;
  canvas.height = BUILD_CARD_HEIGHT;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("无法创建 Canvas 2D 上下文。");
  }

  const {
    graph,
    route,
    datasetLabel,
    startNodeId,
    targetNodeIds,
    showRawAttributeLabels,
    skillLinkSummaries,
    totalSpiritReservation = 0,
  } = input;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, BUILD_CARD_WIDTH, BUILD_CARD_HEIGHT);
  bg.addColorStop(0, "#09090b");
  bg.addColorStop(0.55, "#111116");
  bg.addColorStop(1, "#18181b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, BUILD_CARD_WIDTH, BUILD_CARD_HEIGHT);

  // Subtle gold radial glow behind tree viewport
  const glow = ctx.createRadialGradient(356, 350, 20, 356, 350, 340);
  glow.addColorStop(0, "rgba(245, 158, 11, 0.11)");
  glow.addColorStop(1, "rgba(245, 158, 11, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, BUILD_CARD_WIDTH, BUILD_CARD_HEIGHT);

  // Outer card frame
  ctx.strokeStyle = "rgba(245, 158, 11, 0.35)";
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, 16, 16, BUILD_CARD_WIDTH - 32, BUILD_CARD_HEIGHT - 32, 16);
  ctx.stroke();

  // Header
  ctx.fillStyle = "#fbbf24";
  ctx.font = "700 22px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.textBaseline = "top";
  ctx.fillText("PoE2 Wiki · 天赋构筑分享卡", 36, 34);

  ctx.fillStyle = "#a1a1aa";
  ctx.font = "500 14px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillText(truncateText(ctx, datasetLabel, 640), 36, 63);

  // Right version badge
  const badgeText = `v1.6.0 · PoE2 ${graph.metadata.gameVersion}`;
  ctx.font = "600 13px system-ui, -apple-system, 'Segoe UI', sans-serif";
  const badgeW = Math.ceil(ctx.measureText(badgeText).width) + 24;
  drawRoundedRectPath(ctx, BUILD_CARD_WIDTH - 36 - badgeW, 36, badgeW, 28, 14);
  ctx.fillStyle = "rgba(245, 158, 11, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 158, 11, 0.4)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#fcd34d";
  ctx.fillText(badgeText, BUILD_CARD_WIDTH - 36 - badgeW + 12, 43);

  // Left: Passive tree preview panel
  const mapX = 36;
  const mapY = 96;
  const mapW = 640;
  const mapH = 524;
  drawRoundedRectPath(ctx, mapX, mapY, mapW, mapH, 12);
  ctx.fillStyle = "#0b0b0f";
  ctx.fill();
  ctx.strokeStyle = "#27272a";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Compute graph bounds
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const n of graph.nodes) {
    if (n.position.x < minX) minX = n.position.x;
    if (n.position.x > maxX) maxX = n.position.x;
    if (n.position.y < minY) minY = n.position.y;
    if (n.position.y > maxY) maxY = n.position.y;
  }

  if (Number.isFinite(minX) && Number.isFinite(maxX)) {
    const spanX = Math.max(maxX - minX, 1);
    const spanY = Math.max(maxY - minY, 1);
    const pad = 28;
    const scale = Math.min((mapW - pad * 2) / spanX, (mapH - pad * 2) / spanY);
    const cxWorld = (minX + maxX) / 2;
    const cyWorld = (minY + maxY) / 2;
    const cxScreen = mapX + mapW / 2;
    const cyScreen = mapY + mapH / 2;

    const toScreenX = (wx: number) => cxScreen + (wx - cxWorld) * scale;
    const toScreenY = (wy: number) => cyScreen + (wy - cyWorld) * scale;

    const nodesById = new Map(graph.nodes.map((n) => [n.id, n]));
    const selectedSet = new Set(route.selectedNodeIds);
    const targetSet = new Set(targetNodeIds);
    const routeEdgeKeys = new Set(route.selectedEdges.map((e) => canonicalEdgeKey(e.from, e.to)));

    const highlightedEdges: Array<{
      ax: number;
      ay: number;
      bx: number;
      by: number;
      arc?: PassiveEdgeArc;
    }> = [];

    // 1. Base edges
    ctx.save();
    ctx.beginPath();
    ctx.rect(mapX + 2, mapY + 2, mapW - 4, mapH - 4);
    ctx.clip();

    ctx.strokeStyle = "rgba(82, 82, 91, 0.55)";
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    for (const edge of graph.edges) {
      const a = nodesById.get(edge.from);
      const b = nodesById.get(edge.to);
      if (!a || !b) continue;
      const ax = toScreenX(a.position.x);
      const ay = toScreenY(a.position.y);
      const bx = toScreenX(b.position.x);
      const by = toScreenY(b.position.y);
      const screenArc = edge.arc
        ? {
            cx: toScreenX(edge.arc.cx),
            cy: toScreenY(edge.arc.cy),
            radius: edge.arc.radius * scale,
          }
        : undefined;

      if (routeEdgeKeys.has(canonicalEdgeKey(edge.from, edge.to))) {
        highlightedEdges.push({ ax, ay, bx, by, arc: screenArc });
      } else {
        drawPassiveEdgePath(ctx, ax, ay, bx, by, screenArc);
      }
    }
    ctx.stroke();

    // 2. Unselected nodes (subtle silhouette)
    ctx.fillStyle = "rgba(113, 113, 122, 0.45)";
    for (const n of graph.nodes) {
      if (selectedSet.has(n.id) || n.id === startNodeId || targetSet.has(n.id)) {
        continue;
      }
      const r = n.kind === "keystone" ? 2.4 : n.kind === "notable" ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.arc(toScreenX(n.position.x), toScreenY(n.position.y), r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Highlighted route edges
    if (highlightedEdges.length > 0) {
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (const e of highlightedEdges) {
        drawPassiveEdgePath(ctx, e.ax, e.ay, e.bx, e.by, e.arc);
      }
      ctx.stroke();
    }

    // 4. Highlighted route / target / start nodes
    for (const n of graph.nodes) {
      const isStart = n.id === startNodeId;
      const isTarget = targetSet.has(n.id);
      const isSelected = selectedSet.has(n.id);
      if (!isStart && !isTarget && !isSelected) continue;

      const sx = toScreenX(n.position.x);
      const sy = toScreenY(n.position.y);
      const r = isStart || isTarget ? 4.8 : n.kind === "keystone" ? 4.2 : 3;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fillStyle = isStart ? "#34d399" : isTarget ? "#f59e0b" : "#fcd34d";
      ctx.fill();
      if (isStart || isTarget) {
        ctx.strokeStyle = "#09090b";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Right Panel: Summary + Attributes
  const rightX = 700;
  const rightW = 464;

  // Stat Overview Box
  drawRoundedRectPath(ctx, rightX, mapY, rightW, 134, 12);
  ctx.fillStyle = "#121217";
  ctx.fill();
  ctx.strokeStyle = "#27272a";
  ctx.lineWidth = 1;
  ctx.stroke();

  const classLabel =
    graph.classStarts.find((cs) => cs.startNodeId === startNodeId)?.name ??
    (startNodeId || "未选择起点");
  const startNode = graph.nodes.find((n) => n.id === startNodeId);

  ctx.fillStyle = "#e4e4e7";
  ctx.font = "600 15px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillText(
    truncateText(
      ctx,
      `职业起点：${classLabel}${startNode ? ` (${startNode.name})` : ""}`,
      rightW - 36
    ),
    rightX + 18,
    mapY + 18
  );

  // 3 KPI tiles inside Stat Box
  const kpis = [
    {
      label: "已分配点数",
      value: `${route.allocatedPoints} 点`,
      sub: route.overBudget ? `超预算 ${route.overBudgetBy} 点` : `预算 ${route.pointBudget} 点`,
      color: route.overBudget ? "#f87171" : "#fbbf24",
    },
    {
      label: "目标节点数",
      value: `${targetNodeIds.length} 个`,
      sub: route.reachable ? "全目标可达" : `不可达 ${route.unreachableTargets.length}`,
      color: route.reachable ? "#34d399" : "#f87171",
    },
    {
      label: "属性收益分",
      value: route.totalBenefitScore.toFixed(1),
      sub: `${route.attributeSummary.length} 项累计词缀`,
      color: "#38bdf8",
    },
  ];

  const tileW = (rightW - 36 - 20) / 3;
  kpis.forEach((kpi, idx) => {
    const tx = rightX + 18 + idx * (tileW + 10);
    const ty = mapY + 50;
    drawRoundedRectPath(ctx, tx, ty, tileW, 68, 8);
    ctx.fillStyle = "#18181f";
    ctx.fill();

    ctx.fillStyle = "#a1a1aa";
    ctx.font = "500 11px system-ui, -apple-system, 'Segoe UI', sans-serif";
    ctx.fillText(kpi.label, tx + 10, ty + 10);

    ctx.fillStyle = kpi.color;
    ctx.font = "700 18px system-ui, -apple-system, 'Segoe UI', sans-serif";
    ctx.fillText(kpi.value, tx + 10, ty + 27);

    ctx.fillStyle = "#71717a";
    ctx.font = "500 11px system-ui, -apple-system, 'Segoe UI', sans-serif";
    ctx.fillText(truncateText(ctx, kpi.sub, tileW - 18), tx + 10, ty + 49);
  });

  // Skill Links Box (optional when BD skill links exist)
  const hasSkillLinks = Boolean(skillLinkSummaries && skillLinkSummaries.length > 0);
  let attrBoxY = mapY + 148;
  let attrBoxH = mapH - 148;
  let maxTopAttributes = 8;

  if (hasSkillLinks && skillLinkSummaries) {
    const linksBoxY = mapY + 148;
    const linksBoxH = 122;
    drawRoundedRectPath(ctx, rightX, linksBoxY, rightW, linksBoxH, 12);
    ctx.fillStyle = "#121217";
    ctx.fill();
    ctx.strokeStyle = "#27272a";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "#f4f4f5";
    ctx.font = "600 14px system-ui, -apple-system, 'Segoe UI', sans-serif";
    ctx.fillText("核心技能连线", rightX + 18, linksBoxY + 14);

    if (totalSpiritReservation > 0) {
      const spiritBadge = `总精魂 ${totalSpiritReservation}`;
      ctx.font = "600 11px system-ui, -apple-system, 'Segoe UI', sans-serif";
      const sbW = Math.ceil(ctx.measureText(spiritBadge).width) + 16;
      drawRoundedRectPath(ctx, rightX + rightW - 18 - sbW, linksBoxY + 11, sbW, 22, 11);
      ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
      ctx.fill();
      ctx.fillStyle = "#7dd3fc";
      ctx.fillText(spiritBadge, rightX + rightW - 18 - sbW + 8, linksBoxY + 16);
    }

    skillLinkSummaries.slice(0, 2).forEach((link, idx) => {
      const rowY = linksBoxY + 44 + idx * 36;
      drawRoundedRectPath(ctx, rightX + 16, rowY, rightW - 32, 30, 6);
      ctx.fillStyle = idx % 2 === 0 ? "#18181f" : "#14141a";
      ctx.fill();

      const metaLabel =
        link.spiritReservation > 0
          ? `${link.spiritReservation} 精魂 · ${link.costMultiplierPct}%`
          : `${link.costMultiplierPct}% 倍率`;
      ctx.font = "600 11px system-ui, -apple-system, 'Segoe UI', sans-serif";
      const metaW = ctx.measureText(metaLabel).width;
      ctx.fillStyle = "#fbbf24";
      ctx.fillText(metaLabel, rightX + rightW - 26 - metaW, rowY + 9);

      const lineText =
        link.supportLabels.length > 0
          ? `${link.activeLabel} + ${link.supportLabels.join(" / ")}`
          : link.activeLabel;
      ctx.fillStyle = "#e4e4e7";
      ctx.font = "500 12px system-ui, -apple-system, 'Segoe UI', sans-serif";
      ctx.fillText(truncateText(ctx, lineText, rightW - 60 - metaW), rightX + 26, rowY + 9);
    });

    attrBoxY = linksBoxY + linksBoxH + 12;
    attrBoxH = mapY + mapH - attrBoxY;
    maxTopAttributes = 5;
  }

  // Attribute Summary Box
  drawRoundedRectPath(ctx, rightX, attrBoxY, rightW, attrBoxH, 12);
  ctx.fillStyle = "#121217";
  ctx.fill();
  ctx.strokeStyle = "#27272a";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#f4f4f5";
  ctx.font = "600 15px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillText(`核心累计属性收益（Top ${maxTopAttributes}）`, rightX + 18, attrBoxY + 14);

  const topAttributes = route.attributeSummary.slice(0, maxTopAttributes);
  if (topAttributes.length === 0) {
    ctx.fillStyle = "#71717a";
    ctx.font = "500 13px system-ui, -apple-system, 'Segoe UI', sans-serif";
    ctx.fillText(
      "当前路线暂无可聚合属性（请选择关键目标节点以生成收益清单）",
      rightX + 18,
      attrBoxY + 48
    );
  } else {
    topAttributes.forEach((item, idx) => {
      const rowY = attrBoxY + 44 + idx * 37;
      drawRoundedRectPath(ctx, rightX + 16, rowY, rightW - 32, 30, 6);
      ctx.fillStyle = idx % 2 === 0 ? "#18181f" : "#14141a";
      ctx.fill();

      const displayLabel = showRawAttributeLabels
        ? item.label
        : localizeAttributeLabel(item.key, item.label);
      const valueText = `+${item.totalValue}${item.unit ?? ""}`;

      ctx.font = "600 13px system-ui, -apple-system, 'Segoe UI', sans-serif";
      const valWidth = ctx.measureText(valueText).width;
      ctx.fillStyle = "#fbbf24";
      ctx.fillText(valueText, rightX + rightW - 26 - valWidth, rowY + 8);

      ctx.fillStyle = "#d4d4d8";
      ctx.font = "500 13px system-ui, -apple-system, 'Segoe UI', sans-serif";
      ctx.fillText(truncateText(ctx, displayLabel, rightW - 64 - valWidth), rightX + 26, rowY + 8);
    });
  }

  // Footer Attribution
  ctx.fillStyle = "#71717a";
  ctx.font = "500 12px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillText(
    "数据来源：Grinding Gear Games 官方 PoE2 导出 · 非商业粉丝构筑分享卡（含合规声明）",
    36,
    635
  );
  const urlText = "poe2-wiki-six.vercel.app/passive-tree";
  const urlW = ctx.measureText(urlText).width;
  ctx.fillText(urlText, BUILD_CARD_WIDTH - 36 - urlW, 635);
}

/**
 * Render and trigger a PNG file download named `poe2-build-card.png`.
 */
export async function exportBuildCardPng(
  input: BuildCardRenderInput,
  filename = "poe2-build-card.png"
): Promise<void> {
  const canvas = document.createElement("canvas");
  renderBuildCardToCanvas(canvas, input);

  const blob = await new Promise<Blob | null>((resolve) => {
    if (typeof canvas.toBlob === "function") {
      canvas.toBlob((b) => resolve(b), "image/png");
    } else {
      resolve(null);
    }
  });

  const anchor = document.createElement("a");
  if (blob) {
    const objectUrl = URL.createObjectURL(blob);
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    return;
  }

  const dataUrl = canvas.toDataURL("image/png");
  anchor.href = dataUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
