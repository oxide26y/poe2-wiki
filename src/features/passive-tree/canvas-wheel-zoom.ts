export interface CanvasViewTransform {
  x: number;
  y: number;
  zoom: number;
}

export interface WheelZoomOptions {
  minZoom?: number;
  maxZoom?: number;
}

/**
 * Compute pointer-anchored smooth zoom transform from a native WheelEvent.
 * Normalizes line/page delta modes and scales sensitivity for trackpad pinch gestures (`ctrlKey`).
 */
export function computeCursorAnchoredWheelTransform(
  current: CanvasViewTransform,
  event: Pick<WheelEvent, "deltaY" | "deltaMode" | "ctrlKey" | "clientX" | "clientY">,
  rect: Pick<DOMRect, "left" | "top" | "width" | "height">,
  options: WheelZoomOptions = {}
): CanvasViewTransform {
  const minZoom = options.minZoom ?? 0.06;
  const maxZoom = options.maxZoom ?? 3;

  const unitScale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
  const normalizedDelta = event.deltaY * unitScale;
  if (!Number.isFinite(normalizedDelta) || normalizedDelta === 0) {
    return current;
  }

  const sensitivity = event.ctrlKey ? 0.008 : 0.0018;
  const clampedDelta = Math.max(-180, Math.min(180, normalizedDelta));
  const factor = Math.exp(-clampedDelta * sensitivity);

  const nextZoom = Math.min(maxZoom, Math.max(minZoom, current.zoom * factor));
  if (nextZoom === current.zoom) {
    return current;
  }

  const midX = event.clientX - (rect.left + rect.width / 2);
  const midY = event.clientY - (rect.top + rect.height / 2);
  const scaleFactor = nextZoom / current.zoom;

  return {
    x: midX - (midX - current.x) * scaleFactor,
    y: midY - (midY - current.y) * scaleFactor,
    zoom: nextZoom,
  };
}
