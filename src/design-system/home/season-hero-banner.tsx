import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ArtworkOverlay, MagicGlow, OrnateFrame } from "../decorative";
import { OrnateButton } from "../components";
import { SeasonBadge } from "./season-badge";
import { SeasonQuickLinks, type SeasonQuickLinkItem } from "./season-quick-links";

export interface SeasonHeroBannerProps {
  badgeLabel?: string;
  title: string;
  subtitle: string;
  statsSummary?: string;
  quickLinks: readonly SeasonQuickLinkItem[];
  ctaLabel?: string;
  ctaHref?: string;
  artworkSrc?: string;
  artworkAlt?: string;
  className?: string;
}

/** HOME-001: Featured Web PC hero banner separating background cosmic gate art from foreground typography and quick links. */
export function SeasonHeroBanner({
  badgeLabel = "PoE2 官方数据",
  title,
  subtitle,
  statsSummary,
  quickLinks,
  ctaLabel = "打开天赋树规划器",
  ctaHref = "/passive-tree",
  artworkSrc = "/assets/home/season-portal-art.jpg",
  artworkAlt = "PoE2 星界观测门廊艺术背景",
  className,
}: SeasonHeroBannerProps) {
  return (
    <OrnateFrame
      variant="featured"
      padding="none"
      as="section"
      aria-label={title}
      className={cn("relative min-h-[164px] overflow-hidden bg-[var(--ds-bg-panel)]", className)}
    >
      {/* Separated background artwork layer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none">
        <Image
          src={artworkSrc}
          alt={artworkAlt}
          fill
          sizes="(max-width: 768px) 100vw, 1280px"
          unoptimized
          className="object-cover object-right opacity-90"
        />
        <MagicGlow tone="arcane-purple" intensity="medium" position="top-right" />
        <ArtworkOverlay direction="left" scrim="medium" goldTint />
      </div>

      {/* Foreground typography, real dataset stats, and quick links */}
      <div className="relative z-10 flex flex-col justify-between gap-4 p-4 sm:p-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <SeasonBadge label={badgeLabel} data-testid="home-002" />
            {statsSummary ? (
              <span className="ds-type-caption ds-type-numeric rounded-[var(--ds-radius-badge)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-base)]/80 px-2.5 py-0.5 text-[var(--ds-text-secondary)]">
                {statsSummary}
              </span>
            ) : null}
          </div>

          <h2 className="ds-type-display text-[var(--ds-gold-bright)]">{title}</h2>
          <p className="ds-type-body max-w-2xl text-[var(--ds-text-secondary)]">{subtitle}</p>

          <div data-testid="home-003" className="pt-1">
            <SeasonQuickLinks items={quickLinks} />
          </div>
        </div>

        <div className="flex shrink-0 items-center lg:pb-0.5">
          <Link href={ctaHref}>
            <OrnateButton
              variant="primary"
              size="md"
              rightIcon={<ChevronRight className="h-4 w-4" />}
            >
              {ctaLabel}
            </OrnateButton>
          </Link>
        </div>
      </div>
    </OrnateFrame>
  );
}
