import Link from "next/link";
import { cn } from "@/lib/utils";
import { MetalDivider } from "../decorative";
import { WEB_NAV_ITEMS, type WebNavItem } from "./nav-items";

export interface DesktopFooterProps {
  items?: readonly WebNavItem[];
  versionLabel?: string;
  disclaimer?: string;
  onNavigate?: (href: string) => void;
  className?: string;
}

/** LAYOUT-010: Web PC footer with 7-route quick links, version badge, and Grinding Gear Games fan-site notice. */
export function DesktopFooter({
  items = WEB_NAV_ITEMS,
  versionLabel = "PoE2 Wiki · Web PC V1.0",
  disclaimer = "非官方粉丝资料站，游戏数据、技能术语与世界观设定版权归 Grinding Gear Games 所有。",
  onNavigate,
  className,
}: DesktopFooterProps) {
  return (
    <footer
      className={cn(
        "border-t border-[var(--ds-border-subtle)] bg-[var(--ds-bg-sidebar)] px-4 pt-3 pb-20 text-[var(--ds-text-muted)] md:px-6 md:pb-5 lg:px-8",
        className
      )}
    >
      <MetalDivider variant="diamond" className="mb-3" />
      <div className="mx-auto flex max-w-[2560px] flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-1">
          <span className="ds-type-caption font-semibold tracking-wider text-[var(--ds-gold-primary)] uppercase">
            {versionLabel}
          </span>
          <p className="ds-type-caption text-[var(--ds-text-muted)]">{disclaimer}</p>
        </div>

        <nav aria-label="页脚快捷导航" className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={
                onNavigate
                  ? (event) => {
                      event.preventDefault();
                      onNavigate(item.href);
                    }
                  : undefined
              }
              className="ds-type-small whitespace-nowrap text-[var(--ds-text-secondary)] transition-colors hover:text-[var(--ds-gold-bright)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-gold-primary)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
