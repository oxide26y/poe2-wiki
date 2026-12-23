import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ArtworkOverlay, MagicGlow, OrnateFrame } from "../decorative";
import { GameBadge, OrnateButton } from "../components";
import { BuildTagGroup, type BuildTagItem } from "./build-tag-group";
import { CharacterArtwork } from "./character-artwork";

export interface FeaturedBuildBannerProps {
  badgeLabel?: string;
  title: string;
  description: string;
  tags: readonly BuildTagItem[];
  ctaLabel?: string;
  ctaHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  artworkSrc?: string;
  artworkAlt?: string;
  className?: string;
}

/** HOME-006: Full-width featured build/ascendancy showcase banner combining CharacterArtwork, BuildTagGroup, and CTAs. */
export function FeaturedBuildBanner({
  badgeLabel = "构筑示例 · 官方升华路线",
  title,
  description,
  tags,
  ctaLabel = "打开升华天赋盘",
  ctaHref,
  secondaryLabel = "职业详情",
  secondaryHref,
  artworkSrc = "/assets/home/featured-sorceress-art.jpg",
  artworkAlt = "风暴编织者星界雷电角色插画",
  className,
}: FeaturedBuildBannerProps) {
  return (
    <OrnateFrame
      variant="astral"
      padding="none"
      as="section"
      aria-label={title}
      className={cn("relative min-h-[120px] overflow-hidden bg-[var(--ds-bg-panel)]", className)}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none">
        <MagicGlow tone="arcane-blue" intensity="subtle" position="top-right" />
        <ArtworkOverlay direction="left" scrim="light" />
      </div>

      <div className="relative z-10 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div data-testid="home-007" className="shrink-0">
            <CharacterArtwork
              src={artworkSrc}
              alt={artworkAlt}
              tone="route-a"
              className="h-24 w-full sm:h-24 sm:w-44 [&_img]:object-cover [&_img]:object-top"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <GameBadge tone="arcane" size="sm" diamond>
                {badgeLabel}
              </GameBadge>
            </div>
            <h3 className="ds-type-section truncate text-[var(--ds-gold-bright)]">{title}</h3>
            <p className="ds-type-small line-clamp-2 max-w-3xl text-[var(--ds-text-secondary)]">
              {description}
            </p>
            <div data-testid="home-008">
              <BuildTagGroup tags={tags} />
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {secondaryHref && secondaryLabel ? (
            <Link href={secondaryHref}>
              <OrnateButton variant="secondary" size="sm">
                {secondaryLabel}
              </OrnateButton>
            </Link>
          ) : null}
          <Link href={ctaHref}>
            <OrnateButton
              variant="arcane"
              size="sm"
              rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
            >
              {ctaLabel}
            </OrnateButton>
          </Link>
        </div>
      </div>
    </OrnateFrame>
  );
}
