import type { PassiveEdgeArc } from "@/domain/passive-tree";

/**
 * Append a straight line or shorter orbital circular arc sub-path between
 * `(ax, ay)` and `(bx, by)` onto a Canvas 2D path.
 */
export function drawPassiveEdgePath(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  arc?: PassiveEdgeArc
): void {
  if (!arc || !Number.isFinite(arc.radius) || arc.radius <= 0) {
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    return;
  }

  const startAngle = Math.atan2(ay - arc.cy, ax - arc.cx);
  const endAngle = Math.atan2(by - arc.cy, bx - arc.cx);
  let delta = endAngle - startAngle;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;

  if (Math.abs(delta) < 0.01 || Math.abs(delta) >= Math.PI - 0.01) {
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    return;
  }

  const startX = arc.cx + arc.radius * Math.cos(startAngle);
  const startY = arc.cy + arc.radius * Math.sin(startAngle);
  const anticlockwise = delta < 0;

  ctx.moveTo(startX, startY);
  ctx.arc(arc.cx, arc.cy, arc.radius, startAngle, endAngle, anticlockwise);
}
