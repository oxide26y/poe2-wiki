"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  DesktopAppShell,
  type DesktopMainMaxWidth,
  type DesktopHeaderProps,
  type DesktopFooterProps,
} from "../layout";
import { GameBadge } from "../components";

export interface ShowcaseNavItem {
  id: string;
  href: string;
  label: string;
  shortLabel: string;
  group: "overview" | "foundations" | "components" | "templates";
}

export const SHOWCASE_NAV_ITEMS: readonly ShowcaseNavItem[] = [
  {
    id: "SHOW-001",
    href: "/design-system",
    label: "总览 Overview",
    shortLabel: "总览",
    group: "overview",
  },
  {
    id: "SHOW-002",
    href: "/design-system/tokens",
    label: "Tokens 设计变量",
    shortLabel: "Tokens",
    group: "foundations",
  },
  {
    id: "SHOW-003",
    href: "/design-system/decorations",
    label: "装饰系统 Decorations",
    shortLabel: "装饰",
    group: "foundations",
  },
  {
    id: "SHOW-004",
    href: "/design-system/buttons",
    label: "按钮 Buttons",
    shortLabel: "按钮",
    group: "components",
  },
  {
    id: "SHOW-005",
    href: "/design-system/forms",
    label: "表单 Forms",
    shortLabel: "表单",
    group: "components",
  },
  {
    id: "SHOW-006",
    href: "/design-system/navigation",
    label: "导航 Navigation",
    shortLabel: "导航",
    group: "components",
  },
  {
    id: "SHOW-007",
    href: "/design-system/panels",
    label: "面板与浮层 Panels",
    shortLabel: "面板",
    group: "components",
  },
  {
    id: "SHOW-008",
    href: "/design-system/home",
    label: "首页 Home",
    shortLabel: "首页",
    group: "templates",
  },
  {
    id: "SHOW-009",
    href: "/design-system/passive-tree",
    label: "天赋树 Passive Tree",
    shortLabel: "天赋树",
    group: "templates",
  },
  {
    id: "SHOW-010",
    href: "/design-system/workspace",
    label: "工作台 Workspace",
    shortLabel: "工作台",
    group: "templates",
  },
  {
    id: "SHOW-011",
    href: "/design-system/favorites",
    label: "收藏夹 Favorites",
    shortLabel: "收藏",
    group: "templates",
  },
  {
    id: "SHOW-013",
    href: "/design-system/ui-kit",
    label: "八大 UI Kit 索引",
    shortLabel: "UI Kit",
    group: "overview",
  },
] as const;

export interface ShowcaseShellProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  badgeText?: string;
  showId?: string;
  testId?: string;
  activePath?: string;
  maxWidth?: DesktopMainMaxWidth;
  headerActions?: React.ReactNode;
  headerProps?: Partial<DesktopHeaderProps>;
  footerProps?: Partial<DesktopFooterProps>;
  className?: string;
  children: React.ReactNode;
}

/** Shared Web PC Showcase wrapper built on DesktopAppShell with sub-navigation tabs across all 12 design-system showcase routes. */
export function ShowcaseShell({
  title,
  subtitle = "PoE2 Wiki Desktop V1.0 · Web PC 设计系统交互式展示台",
  eyebrow = "DESIGN SYSTEM V1.0",
  badgeText = "SHOWCASE",
  showId,
  testId,
  activePath,
  maxWidth = "2560",
  headerActions,
  headerProps,
  footerProps,
  className,
  children,
}: ShowcaseShellProps) {
  const pathname = usePathname();
  const currentPath = activePath ?? pathname ?? "/design-system";

  return (
    <DesktopAppShell
      activeHref="/design-system"
      maxWidth={maxWidth}
      headerProps={{
        title,
        subtitle,
        eyebrow: showId ? `${eyebrow} · ${showId}` : eyebrow,
        badgeText,
        showSearch: false,
        actions: (
          <div className="flex flex-wrap items-center gap-2">
            {headerActions}
            <Link
              href="/design-system/ui-kit"
              className="inline-flex h-8 items-center gap-1.5 rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-card)] px-3 text-xs font-medium text-[var(--ds-gold-bright)] transition-colors hover:border-[var(--ds-gold-primary)] hover:bg-[var(--ds-bg-hover)]"
            >
              UI Kit 总索引
            </Link>
          </div>
        ),
        children: (
          <nav
            aria-label="设计系统展示页子导航"
            data-testid="showcase-subnav"
            className="ds-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto border-t border-[var(--ds-border-subtle)]/80 pt-2.5 pb-1"
          >
            {SHOWCASE_NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/design-system"
                  ? currentPath === "/design-system"
                  : currentPath === item.href || currentPath.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-[var(--ds-radius-sm)] border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-gold-primary)]",
                    isActive
                      ? "border-[var(--ds-gold-primary)] bg-[var(--ds-gold-dark)]/85 text-[var(--ds-gold-bright)] shadow-[var(--ds-glow-gold)]"
                      : "border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)]/90 text-[var(--ds-text-secondary)] hover:border-[var(--ds-gold-border)] hover:bg-[var(--ds-bg-hover)] hover:text-[var(--ds-text-primary)]"
                  )}
                >
                  <span>{item.shortLabel}</span>
                  {isActive ? (
                    <GameBadge tone="gold" size="sm" className="h-4 px-1 text-[10px]">
                      {item.id}
                    </GameBadge>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        ),
        ...headerProps,
      }}
      footerProps={{
        versionLabel: "PoE2 Wiki · Desktop Design System V1.0 Showcase",
        ...footerProps,
      }}
    >
      <div data-testid={testId} className={cn("space-y-6", className)}>
        {children}
      </div>
    </DesktopAppShell>
  );
}
