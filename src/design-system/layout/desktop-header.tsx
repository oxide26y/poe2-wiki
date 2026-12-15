"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { GameBadge } from "../components";
import { ArtworkOverlay, GothicBackground } from "../decorative";
import { GlobalSearch, type GlobalSearchProps } from "./global-search";

export interface DesktopHeaderProps {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  badgeText?: string;
  showSearch?: boolean;
  searchProps?: GlobalSearchProps;
  actions?: React.ReactNode;
  mobileLeading?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

/** LAYOUT-005: Atmospheric 112px Web PC header banner with GothicBackground, ArtworkOverlay, title lockup, and GlobalSearch. */
export function DesktopHeader({
  title = "流放之路 2 · Web 百科与构筑工作台",
  subtitle = "Path of Exile 2 · 技能 · 装备 · 升华 · 机制 · 天赋树规划",
  eyebrow = "WEB PC EDITION",
  badgeText = "Early Access 0.1.x",
  showSearch = true,
  searchProps,
  actions,
  mobileLeading,
  className,
  children,
}: DesktopHeaderProps) {
  return (
    <header
      className={cn(
        "@container relative overflow-hidden border-b border-[var(--ds-gold-border)]/70 bg-[var(--ds-bg-base)]",
        "min-h-[76px] md:min-h-[var(--ds-header-height,112px)]",
        className
      )}
    >
      <GothicBackground variant="header" />
      <ArtworkOverlay direction="left" scrim="medium" goldTint />

      <div className="relative z-10 flex h-full min-h-[inherit] flex-col justify-center gap-3 px-4 py-3 @[820px]:flex-row @[820px]:items-center @[820px]:justify-between @[820px]:gap-6 md:px-6 md:py-4 lg:px-8">
        <div className="flex min-w-0 items-center gap-3 @[820px]:max-w-[44%]">
          {mobileLeading ? <div className="shrink-0 md:hidden">{mobileLeading}</div> : null}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {eyebrow ? (
                <span className="ds-type-caption font-semibold tracking-[0.16em] text-[var(--ds-gold-primary)] uppercase">
                  {eyebrow}
                </span>
              ) : null}
              {badgeText ? (
                <GameBadge tone="gold" size="sm" diamond>
                  {badgeText}
                </GameBadge>
              ) : null}
            </div>
            <h1 className="ds-type-page truncate text-[var(--ds-text-primary)]">{title}</h1>
            {subtitle ? (
              <p className="ds-type-small hidden truncate text-[var(--ds-text-secondary)] sm:block">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex w-full min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-end @[820px]:flex-1">
          {showSearch ? (
            <GlobalSearch
              className="w-full min-w-0 sm:min-w-[240px] sm:flex-1 md:max-w-[460px] lg:max-w-[520px]"
              {...searchProps}
            />
          ) : null}
          {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
        </div>
      </div>

      {children ? <div className="relative z-10 px-4 pb-3 md:px-6 lg:px-8">{children}</div> : null}
    </header>
  );
}
