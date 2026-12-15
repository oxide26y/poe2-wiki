import Link from "next/link";
import { cn } from "@/lib/utils";

export interface SeasonQuickLinkItem {
  label: string;
  href: string;
  badge?: string;
}

export interface SeasonQuickLinksProps {
  items: readonly SeasonQuickLinkItem[];
  className?: string;
}

/** HOME-003: Inline vertical-bar separated quick links anchored along the bottom of SeasonHeroBanner. */
export function SeasonQuickLinks({ items, className }: SeasonQuickLinksProps) {
  return (
    <nav
      aria-label="核心栏目快捷直达"
      className={cn("flex flex-wrap items-center gap-y-1.5", className)}
    >
      {items.map((item, idx) => (
        <span key={item.href} className="inline-flex items-center">
          {idx > 0 ? (
            <span
              aria-hidden="true"
              className="mx-2.5 h-3 w-px bg-[var(--ds-gold-border)]/70 select-none"
            />
          ) : null}
          <Link
            href={item.href}
            className="ds-type-small inline-flex items-center gap-1.5 whitespace-nowrap text-[var(--ds-text-secondary)] transition-colors hover:text-[var(--ds-gold-bright)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-gold-primary)]"
          >
            <span>{item.label}</span>
            {item.badge ? (
              <span className="ds-type-caption ds-type-numeric text-[var(--ds-gold-muted)]">
                ({item.badge})
              </span>
            ) : null}
          </Link>
        </span>
      ))}
    </nav>
  );
}
