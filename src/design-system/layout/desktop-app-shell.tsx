"use client";

import * as React from "react";
import Link from "next/link";
import { BookOpen, GitBranch, Home, Package, Search, Shield, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./brand-logo";
import { DesktopFooter, type DesktopFooterProps } from "./desktop-footer";
import { DesktopHeader, type DesktopHeaderProps } from "./desktop-header";
import { DesktopMain, type DesktopMainMaxWidth } from "./desktop-main";
import { DesktopSidebar, WEB_NAV_ITEMS, type WebNavItem } from "./desktop-sidebar";

const MOBILE_ICON_MAP: Record<
  WebNavItem["iconName"],
  React.ComponentType<{ className?: string }>
> = {
  home: Home,
  search: Search,
  mechanics: BookOpen,
  classes: Shield,
  skills: Sparkles,
  items: Package,
  "passive-tree": GitBranch,
};

export interface DesktopAppShellProps {
  activeHref?: string;
  navItems?: readonly WebNavItem[];
  compactSidebar?: boolean;
  defaultCompactSidebar?: boolean;
  onCompactSidebarChange?: (compact: boolean) => void;
  onNavigate?: (href: string) => void;
  contained?: boolean;
  maxWidth?: DesktopMainMaxWidth;
  headerProps?: DesktopHeaderProps;
  footerProps?: DesktopFooterProps;
  mainId?: string;
  children: React.ReactNode;
  className?: string;
}

/** LAYOUT-001: Responsive Web PC + Mobile Web application shell preserving all 7 Web routes and <768px bottom nav. */
export function DesktopAppShell({
  activeHref = "/",
  navItems = WEB_NAV_ITEMS,
  compactSidebar,
  defaultCompactSidebar = false,
  onCompactSidebarChange,
  onNavigate,
  contained = false,
  maxWidth = "2560",
  headerProps,
  footerProps,
  mainId = "main-content",
  children,
  className,
}: DesktopAppShellProps) {
  const [internalCompact, setInternalCompact] = React.useState(defaultCompactSidebar);
  const isCompact = compactSidebar !== undefined ? compactSidebar : internalCompact;

  function handleCompactChange(next: boolean) {
    if (compactSidebar === undefined) {
      setInternalCompact(next);
    }
    onCompactSidebarChange?.(next);
  }

  return (
    <div
      className={cn(
        "ds-theme relative flex w-full min-w-0 bg-[var(--ds-bg-base)] text-[var(--ds-text-primary)]",
        contained
          ? "min-h-[680px] overflow-x-clip rounded-md border border-[var(--ds-gold-border)]/70"
          : "min-h-screen",
        className
      )}
    >
      <a
        href={`#${mainId}`}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-sm focus:border focus:border-[var(--ds-gold-primary)] focus:bg-[var(--ds-bg-elevated)] focus:px-3 focus:py-1.5 focus:text-sm focus:text-[var(--ds-gold-bright)]"
      >
        跳到主内容
      </a>

      <DesktopSidebar
        items={navItems}
        activeHref={activeHref}
        compact={isCompact}
        onCompactChange={handleCompactChange}
        onNavigate={onNavigate}
        contained={contained}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DesktopHeader
          mobileLeading={<BrandLogo compact showSubtitle={false} />}
          {...headerProps}
        />

        <DesktopMain id={mainId} maxWidth={maxWidth}>
          {children}
        </DesktopMain>

        <DesktopFooter items={navItems} onNavigate={onNavigate} {...footerProps} />

        <nav
          aria-label="移动端底部导航"
          className={cn(
            "grid grid-cols-7 border-t border-[var(--ds-gold-border)]/70 bg-[var(--ds-bg-sidebar)]/95 backdrop-blur-md md:hidden",
            contained ? "sticky bottom-0 z-20" : "fixed inset-x-0 bottom-0 z-40"
          )}
        >
          {navItems.map((item) => {
            const Icon = MOBILE_ICON_MAP[item.iconName];
            const isActive =
              item.href === "/"
                ? activeHref === "/"
                : activeHref === item.href || activeHref.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={
                  onNavigate
                    ? (event) => {
                        event.preventDefault();
                        onNavigate(item.href);
                      }
                    : undefined
                }
                className={cn(
                  "flex min-w-0 flex-col items-center justify-center gap-0.5 py-2 text-[10px] transition-colors",
                  isActive
                    ? "text-[var(--ds-gold-bright)]"
                    : "text-[var(--ds-text-muted)] hover:text-[var(--ds-text-primary)]"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive ? "text-[var(--ds-gold-primary)]" : ""
                  )}
                />
                <span className="max-w-full truncate px-0.5">{item.shortLabel}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
