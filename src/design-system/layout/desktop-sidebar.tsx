"use client";

import * as React from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "../components";
import { MetalDivider } from "../decorative";
import { BrandLogo } from "./brand-logo";
import { WEB_NAV_ITEMS, type WebNavItem } from "./nav-items";
import { SidebarNavItem } from "./sidebar-nav-item";

export { WEB_NAV_ITEMS, type WebNavItem };

export interface DesktopSidebarProps {
  items?: readonly WebNavItem[];
  activeHref?: string;
  compact?: boolean;
  onCompactChange?: (compact: boolean) => void;
  onNavigate?: (href: string) => void;
  contained?: boolean;
  headerSlot?: React.ReactNode;
  footerSlot?: React.ReactNode;
  className?: string;
}

/** LAYOUT-002: Web PC fixed/collapsible left navigation sidebar (144px expanded / 64px compact) with all 7 Web routes. */
export function DesktopSidebar({
  items = WEB_NAV_ITEMS,
  activeHref = "/",
  compact = false,
  onCompactChange,
  onNavigate,
  contained = false,
  headerSlot,
  footerSlot,
  className,
}: DesktopSidebarProps) {
  return (
    <aside
      aria-label="Web PC 侧边导航"
      data-compact={compact ? "true" : "false"}
      style={{
        width: compact ? "var(--ds-sidebar-compact, 64px)" : "var(--ds-sidebar-width, 144px)",
      }}
      className={cn(
        "hidden shrink-0 flex-col border-r border-[var(--ds-border-default)] bg-[var(--ds-bg-sidebar)] transition-[width] duration-200 md:flex",
        contained ? "min-h-full" : "sticky top-0 h-screen",
        className
      )}
    >
      <div
        className={cn(
          "flex flex-col items-center border-b border-[var(--ds-border-subtle)] px-2",
          compact ? "py-3" : "py-4"
        )}
      >
        <BrandLogo compact={compact} />
        {headerSlot ? <div className="mt-2 w-full">{headerSlot}</div> : null}
      </div>

      <nav
        aria-label="主导航路由"
        className="ds-scrollbar flex flex-1 flex-col gap-1 overflow-y-auto px-2 py-3"
      >
        {items.map((item) => {
          const isActive =
            item.href === "/"
              ? activeHref === "/"
              : activeHref === item.href || activeHref.startsWith(`${item.href}/`);
          return (
            <SidebarNavItem
              key={item.href}
              item={item}
              active={isActive}
              compact={compact}
              onNavigate={onNavigate}
            />
          );
        })}
      </nav>

      <div className="mt-auto px-2 pb-3">
        <MetalDivider variant="plain" className="mb-2" />
        {footerSlot ? <div className="mb-2">{footerSlot}</div> : null}
        {onCompactChange ? (
          <div className={cn("flex items-center", compact ? "justify-center" : "justify-between")}>
            {!compact ? (
              <span className="ds-type-caption text-[var(--ds-text-muted)]">收起侧栏</span>
            ) : null}
            <IconButton
              aria-label={compact ? "展开侧边导航" : "收起侧边导航"}
              aria-pressed={compact}
              size="sm"
              variant="ghost"
              icon={
                compact ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )
              }
              onClick={() => onCompactChange(!compact)}
            />
          </div>
        ) : null}
      </div>
    </aside>
  );
}
