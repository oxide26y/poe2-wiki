"use client";

import * as React from "react";
import { Crosshair, Expand, RotateCcw, Shrink, Tag, ZoomIn, ZoomOut } from "lucide-react";
import { IconButton, Tooltip } from "@/design-system/components";
import { cn } from "@/lib/utils";

export interface CanvasToolbarProps {
  zoom: number;
  minZoom?: number;
  maxZoom?: number;
  showLabels?: boolean;
  isFullscreen?: boolean;
  hasRoutes?: boolean;
  orientation?: "vertical" | "horizontal";
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onFitRoutes?: () => void;
  onToggleLabels?: () => void;
  onToggleFullscreen?: () => void;
  className?: string;
}

/**
 * TREE-010: Floating Desktop V1.0 Canvas Toolbar with zoom (0.25x–4x),
 * view reset, route focus, label toggle, and fullscreen trigger.
 */
export function CanvasToolbar({
  zoom,
  minZoom = 0.25,
  maxZoom = 4,
  showLabels = false,
  isFullscreen = false,
  hasRoutes = false,
  orientation = "vertical",
  onZoomIn,
  onZoomOut,
  onResetView,
  onFitRoutes,
  onToggleLabels,
  onToggleFullscreen,
  className,
}: CanvasToolbarProps) {
  const isVertical = orientation === "vertical";
  const tooltipPlacement = isVertical ? "left" : "bottom";
  const canZoomIn = zoom < maxZoom - 1e-4;
  const canZoomOut = zoom > minZoom + 1e-4;
  const clampedZoom = Math.min(maxZoom, Math.max(minZoom, zoom));

  return (
    <div
      role="toolbar"
      aria-label="天赋树画布工具栏"
      aria-orientation={orientation}
      data-testid="tree-canvas-toolbar"
      className={cn(
        "inline-flex items-center gap-1 rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-panel)]/95 p-1.5 shadow-[var(--ds-shadow-elevated)] backdrop-blur-sm",
        isVertical ? "flex-col" : "flex-row flex-wrap",
        className
      )}
    >
      <Tooltip content={`放大 (${maxZoom}x 上限)`} placement={tooltipPlacement}>
        <IconButton
          aria-label="放大画布"
          data-testid="tree-toolbar-zoom-in"
          size="sm"
          variant="secondary"
          disabled={!canZoomIn}
          onClick={onZoomIn}
          icon={<ZoomIn className="h-4 w-4" />}
        />
      </Tooltip>

      <span
        data-testid="tree-toolbar-zoom-value"
        title="当前缩放比例"
        className="ds-type-numeric select-none px-1 py-0.5 text-center text-[11px] font-medium text-[var(--ds-gold-primary)]"
      >
        {clampedZoom.toFixed(2)}x
      </span>

      <Tooltip content={`缩小 (${minZoom}x 下限)`} placement={tooltipPlacement}>
        <IconButton
          aria-label="缩小画布"
          data-testid="tree-toolbar-zoom-out"
          size="sm"
          variant="secondary"
          disabled={!canZoomOut}
          onClick={onZoomOut}
          icon={<ZoomOut className="h-4 w-4" />}
        />
      </Tooltip>

      <span
        aria-hidden="true"
        className={cn(
          "bg-[var(--ds-border-subtle)]",
          isVertical ? "my-0.5 h-px w-5" : "mx-0.5 h-5 w-px"
        )}
      />

      <Tooltip content="重置画布视角" placement={tooltipPlacement}>
        <IconButton
          aria-label="重置视角"
          data-testid="tree-toolbar-reset-view"
          size="sm"
          variant="secondary"
          onClick={onResetView}
          icon={<RotateCcw className="h-4 w-4" />}
        />
      </Tooltip>

      {onFitRoutes ? (
        <Tooltip
          content={hasRoutes ? "适配当前高亮路线" : "暂无规划路线可适配"}
          placement={tooltipPlacement}
        >
          <IconButton
            aria-label="适配路线视角"
            data-testid="tree-toolbar-fit-routes"
            size="sm"
            variant="secondary"
            disabled={!hasRoutes}
            onClick={onFitRoutes}
            icon={<Crosshair className="h-4 w-4" />}
          />
        </Tooltip>
      ) : null}

      {onToggleLabels ? (
        <Tooltip
          content={showLabels ? "隐藏常驻节点标签" : "显示节点标签"}
          placement={tooltipPlacement}
        >
          <IconButton
            aria-label={showLabels ? "隐藏节点标签" : "显示节点标签"}
            data-testid="tree-toolbar-toggle-labels"
            size="sm"
            variant="secondary"
            active={showLabels}
            onClick={onToggleLabels}
            icon={<Tag className="h-4 w-4" />}
          />
        </Tooltip>
      ) : null}

      {onToggleFullscreen ? (
        <Tooltip
          content={isFullscreen ? "退出全屏 (Esc)" : "全屏画布"}
          placement={tooltipPlacement}
        >
          <IconButton
            aria-label={isFullscreen ? "退出全屏" : "全屏画布"}
            data-testid="tree-toolbar-fullscreen"
            size="sm"
            variant="secondary"
            active={isFullscreen}
            onClick={onToggleFullscreen}
            icon={isFullscreen ? <Shrink className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
          />
        </Tooltip>
      ) : null}
    </div>
  );
}
