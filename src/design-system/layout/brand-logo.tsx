import Link from "next/link";
import { cn } from "@/lib/utils";
import { AstralEmblem } from "../decorative";

export interface BrandLogoProps {
  href?: string;
  compact?: boolean;
  showSubtitle?: boolean;
  className?: string;
}

/** LAYOUT-004: Web PC brand crest combining AstralEmblem and bilingual PoE2 Wiki typography. */
export function BrandLogo({
  href = "/",
  compact = false,
  showSubtitle = true,
  className,
}: BrandLogoProps) {
  const content = (
    <span
      className={cn(
        "group inline-flex items-center transition-opacity hover:opacity-95",
        compact ? "justify-center" : "flex-col gap-1.5 text-center",
        className
      )}
    >
      <AstralEmblem
        size={compact ? "sm" : 48}
        glow
        decorative
        className="transition-transform duration-200 group-hover:scale-105"
      />
      {!compact ? (
        <span className="flex flex-col items-center leading-tight">
          <span className="ds-type-caption font-semibold tracking-[0.18em] text-[var(--ds-gold-bright)] uppercase">
            PoE2 Wiki
          </span>
          {showSubtitle ? (
            <span className="text-[11px] tracking-[0.08em] text-[var(--ds-text-muted)]">
              流放之路 2
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      aria-label="PoE2 Wiki 首页"
      className="inline-flex items-center justify-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-gold-primary)]"
    >
      {content}
    </Link>
  );
}
