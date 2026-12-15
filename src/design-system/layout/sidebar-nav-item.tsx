"use client";

import * as React from "react";
import Link from "next/link";
import { BookOpen, GitBranch, Home, Package, Search, Shield, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WebNavItem } from "./nav-items";

const ICON_MAP: Record<WebNavItem["iconName"], React.ComponentType<{ className?: string }>> = {
  home: Home,
  search: Search,
  mechanics: BookOpen,
  classes: Shield,
  skills: Sparkles,
  items: Package,
  "passive-tree": GitBranch,
};

export interface SidebarNavItemProps {
  item: WebNavItem;
  active?: boolean;
  compact?: boolean;
  onNavigate?: (href: string) => void;
  className?: string;
}

/** LAYOUT-003: Single Web PC navigation item with active gold diamond indicator and compact mode. */
export function SidebarNavItem({
  item,
  active = false,
  compact = false,
  onNavigate,
  className,
}: SidebarNavItemProps) {
  const Icon = ICON_MAP[item.iconName];

  return (
    <Link
      href={item.href}
      title={compact ? item.label : item.description}
      aria-label={item.label}
      aria-current={active ? "page" : undefined}
      onClick={(event) => {
        if (onNavigate) {
          event.preventDefault();
          onNavigate(item.href);
        }
      }}
      className={cn(
        "group relative flex items-center rounded-sm border text-sm font-medium transition-colors duration-150",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-gold-primary)]",
        compact ? "h-10 w-full justify-center px-2" : "h-10 w-full gap-2.5 px-3",
        active
          ? "border-[var(--ds-gold-border)] bg-[var(--ds-bg-elevated)] text-[var(--ds-gold-bright)] shadow-[inset_0_0_12px_rgba(212,183,128,0.12)]"
          : "border-transparent text-[var(--ds-text-secondary)] hover:border-[var(--ds-border-subtle)] hover:bg-[var(--ds-bg-hover)] hover:text-[var(--ds-text-primary)]",
        className
      )}
    >
      {active ? (
        <span
          aria-hidden="true"
          className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r bg-[var(--ds-gold-primary)] shadow-[0_0_8px_rgba(212,183,128,0.6)]"
        />
      ) : null}

      <Icon
        className={cn(
          "h-4 w-4 shrink-0 transition-colors",
          active
            ? "text-[var(--ds-gold-primary)]"
            : "text-[var(--ds-text-muted)] group-hover:text-[var(--ds-gold-muted)]"
        )}
      />

      {!compact ? (
        <span className="truncate whitespace-nowrap tracking-wide">{item.label}</span>
      ) : null}

      {!compact && active ? (
        <span aria-hidden="true" className="ml-auto text-[10px] text-[var(--ds-gold-primary)]">
          ◆
        </span>
      ) : null}
    </Link>
  );
}
