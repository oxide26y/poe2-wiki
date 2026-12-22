"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, GitFork, Home, Search, Shield, Sparkles, Swords } from "lucide-react";
import { cn } from "@/lib/utils";
import { BackToTopButton } from "./back-to-top-button";
import { PwaRegistrar } from "./pwa-registrar";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "首页", icon: Home },
  { href: "/search", label: "搜索", icon: Search },
  { href: "/mechanics", label: "机制", icon: BookOpen },
  { href: "/classes", label: "职业", icon: Shield },
  { href: "/skills", label: "技能", icon: Sparkles },
  { href: "/items", label: "装备", icon: Swords },
  { href: "/passive-tree", label: "天赋树", icon: GitFork },
];

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export interface AppShellProps {
  children: React.ReactNode;
}

const STANDALONE_DESIGN_SYSTEM_RE =
  /^\/design-system(?:\/(?:tokens|decorations|buttons|forms|navigation|panels|home|passive-tree|workspace|favorites|ui-kit|sprint-03|sprint-04|sprint-05)(?:\/|$)|\/?$)/;

/** Mobile-first dark-theme responsive shell: sticky header, desktop sidebar, mobile bottom nav. */
export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();

  if (pathname && STANDALONE_DESIGN_SYSTEM_RE.test(pathname)) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-[#111112] text-zinc-100 overflow-x-hidden">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#17171c]/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2 font-semibold tracking-tight text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d3bc8e] rounded-sm"
          >
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#684d2f]/80 bg-[#2b2417] text-[#e6d2aa] text-xs font-bold shadow-sm">
              P2
            </span>
            <span className="truncate tracking-wide">POE2 Wiki</span>
          </Link>
          <span className="shrink-0 whitespace-nowrap rounded-full border border-[#684d2f]/70 bg-[#2b2417]/70 px-2.5 py-0.5 text-[11px] sm:text-xs text-[#d3bc8e]">
            v1.7.0 · PoE2 1.0.0
          </span>
        </div>
      </header>
      <PwaRegistrar />

      <div className="mx-auto flex max-w-7xl">
        <aside
          aria-label="桌面侧边导航"
          className="hidden md:flex md:w-56 md:shrink-0 md:flex-col md:border-r md:border-white/10 md:bg-[#141418]/70 md:min-h-[calc(100vh-3.5rem)] md:p-4"
        >
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d3bc8e]",
                    active
                      ? "bg-[#2b2417]/80 text-[#e6d2aa] border border-[#d3bc8e]/40 shadow-sm"
                      : "text-zinc-300 border border-transparent hover:bg-[#1e1e24] hover:text-zinc-100"
                  )}
                >
                  <Icon
                    className={cn("h-4 w-4 shrink-0", active ? "text-[#d3bc8e]" : "text-zinc-400")}
                    aria-hidden
                  />
                  <span className="flex-1">{item.label}</span>
                  {active ? (
                    <span aria-hidden className="text-[9px] text-[#d3bc8e]">
                      ◆
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-5 pb-[calc(5.25rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-6 md:pb-10">
          {children}
        </main>
      </div>

      <BackToTopButton />

      <nav
        aria-label="移动端底部导航"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#17171c]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <ul className="grid grid-cols-7">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(pathname, item.href);
            return (
              <li key={item.href} className="min-w-0">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-[3.5rem] flex-col items-center justify-center gap-1 px-0.5 py-2 text-[10px] sm:text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#d3bc8e]",
                    active ? "text-[#e6d2aa]" : "text-zinc-400 hover:text-zinc-100"
                  )}
                >
                  {active ? (
                    <span
                      aria-hidden
                      className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-[#d3bc8e]"
                    />
                  ) : null}
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="whitespace-nowrap">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
