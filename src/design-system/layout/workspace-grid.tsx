"use client";

import * as React from "react";
import { Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";
import { Drawer, OrnateButton, OrnatePanel } from "../components";
import { ResizablePanel } from "./resizable-panel";

export interface WorkspaceGridProps {
  routeSidebar?: React.ReactNode;
  routeSidebarTitle?: string;
  analysisPanel?: React.ReactNode;
  analysisTitle?: string;
  resizableAnalysis?: boolean;
  analysisWidth?: number;
  defaultAnalysisWidth?: number;
  onAnalysisWidthChange?: (width: number) => void;
  favoritesPanel?: React.ReactNode;
  favoritesTitle?: string;
  favoritesOpen?: boolean;
  onFavoritesOpenChange?: (open: boolean) => void;
  toolbarEnd?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/** LAYOUT-008: Four-zone Web PC workbench grid (Route Sidebar + Fluid Canvas + Resizable Analysis + Favorites Drawer/Column). */
export function WorkspaceGrid({
  routeSidebar,
  routeSidebarTitle = "路径方案",
  analysisPanel,
  analysisTitle = "属性统计",
  resizableAnalysis = true,
  analysisWidth,
  defaultAnalysisWidth = 248,
  onAnalysisWidthChange,
  favoritesPanel,
  favoritesTitle = "收藏与构筑库",
  favoritesOpen,
  onFavoritesOpenChange,
  toolbarEnd,
  children,
  className,
}: WorkspaceGridProps) {
  const [internalFavOpen, setInternalFavOpen] = React.useState(false);
  const isFavOpen = favoritesOpen !== undefined ? favoritesOpen : internalFavOpen;

  function setFavOpen(next: boolean) {
    if (favoritesOpen === undefined) {
      setInternalFavOpen(next);
    }
    onFavoritesOpenChange?.(next);
  }

  return (
    <section
      aria-label="Web 工作台布局网格"
      className={cn("@container flex min-w-0 flex-col gap-3", className)}
    >
      {favoritesPanel || toolbarEnd ? (
        <div className="flex flex-wrap items-center justify-between gap-2 @[1060px]:justify-end">
          <div className="flex flex-wrap items-center gap-2">{toolbarEnd}</div>
          {favoritesPanel ? (
            <div className="@[1060px]:hidden">
              <OrnateButton
                variant="secondary"
                size="sm"
                leftIcon={<Bookmark className="h-3.5 w-3.5" />}
                onClick={() => setFavOpen(true)}
              >
                {favoritesTitle}
              </OrnateButton>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="flex min-w-0 flex-col gap-3 @[800px]:flex-row @[800px]:items-stretch">
        {routeSidebar ? (
          <aside
            aria-label={routeSidebarTitle}
            className="w-full min-w-0 shrink-0 @[800px]:w-[196px] @[1240px]:w-[var(--ds-route-sidebar-width,220px)]"
          >
            <OrnatePanel title={routeSidebarTitle} padding="sm" className="h-full">
              {routeSidebar}
            </OrnatePanel>
          </aside>
        ) : null}

        <div className="min-w-0 flex-1">{children}</div>

        {analysisPanel ? (
          resizableAnalysis ? (
            <ResizablePanel
              width={analysisWidth}
              defaultWidth={defaultAnalysisWidth}
              minWidth={200}
              maxWidth={360}
              edge="left"
              label={`调整${analysisTitle}宽度`}
              onWidthChange={onAnalysisWidthChange}
            >
              <aside aria-label={analysisTitle} className="h-full min-w-0">
                <OrnatePanel title={analysisTitle} padding="sm" className="h-full">
                  {analysisPanel}
                </OrnatePanel>
              </aside>
            </ResizablePanel>
          ) : (
            <aside
              aria-label={analysisTitle}
              className="w-full min-w-0 shrink-0 @[800px]:w-[var(--ds-analysis-width,248px)]"
            >
              <OrnatePanel title={analysisTitle} padding="sm" className="h-full">
                {analysisPanel}
              </OrnatePanel>
            </aside>
          )
        ) : null}

        {favoritesPanel ? (
          <aside
            aria-label={favoritesTitle}
            className="hidden min-w-0 shrink-0 @[1060px]:block @[1060px]:w-[232px] @[1280px]:w-[var(--ds-favorites-width,264px)]"
          >
            <OrnatePanel title={favoritesTitle} padding="sm" className="h-full">
              {favoritesPanel}
            </OrnatePanel>
          </aside>
        ) : null}
      </div>

      {favoritesPanel ? (
        <Drawer open={isFavOpen} onOpenChange={setFavOpen} title={favoritesTitle} side="right">
          {favoritesPanel}
        </Drawer>
      ) : null}
    </section>
  );
}
