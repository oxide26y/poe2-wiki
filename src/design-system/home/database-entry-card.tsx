import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ArtworkOverlay, OrnateFrame } from "../decorative";
import { GameBadge, type GameBadgeTone } from "../components";

export interface DatabaseEntryCardProps {
  title: string;
  description: string;
  href: string;
  countLabel?: string;
  badgeTone?: GameBadgeTone;
  artworkSrc: string;
  artworkAlt: string;
  className?: string;
}

/** HOME-005: Horizontal illustrated entry card with left 32% dark-fantasy artwork and right serif title & real count. */
export function DatabaseEntryCard({
  title,
  description,
  href,
  countLabel,
  badgeTone = "gold",
  artworkSrc,
  artworkAlt,
  className,
}: DatabaseEntryCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group block min-w-0 rounded-[var(--ds-radius-md)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-gold-primary)]",
        className
      )}
    >
      <OrnateFrame
        variant="ornate"
        padding="none"
        className="relative overflow-hidden bg-[var(--ds-bg-card)] transition-all duration-150 group-hover:border-[var(--ds-gold-primary)] group-hover:bg-[var(--ds-bg-elevated)]"
      >
        <div className="flex min-h-[96px] items-stretch">
          <div className="relative w-[32%] max-w-[136px] min-w-[92px] shrink-0 overflow-hidden bg-[var(--ds-bg-base)]">
            <Image
              src={artworkSrc}
              alt={artworkAlt}
              fill
              sizes="136px"
              unoptimized
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <ArtworkOverlay direction="right" scrim="light" />
          </div>

          <div className="flex min-w-0 flex-1 items-center justify-between gap-2 px-3.5 py-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="ds-type-card truncate text-[var(--ds-gold-bright)] transition-colors group-hover:text-[var(--ds-gold-primary)]">
                  {title}
                </h3>
                {countLabel ? (
                  <GameBadge tone={badgeTone} size="sm">
                    {countLabel}
                  </GameBadge>
                ) : null}
              </div>
              <p className="ds-type-caption line-clamp-2 text-[var(--ds-text-secondary)]">
                {description}
              </p>
            </div>

            <ChevronRight
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-[var(--ds-gold-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--ds-gold-bright)]"
            />
          </div>
        </div>
      </OrnateFrame>
    </Link>
  );
}
