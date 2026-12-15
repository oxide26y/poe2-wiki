import Image from "next/image";
import { cn } from "@/lib/utils";
import { ArtworkOverlay, MagicGlow } from "../decorative";

export interface CharacterArtworkProps {
  src: string;
  alt: string;
  tone?: "arcane-purple" | "arcane-blue" | "gold" | "route-a";
  className?: string;
}

/** HOME-007: Separated dark-fantasy character/scene portrait frame with scrim overlay and controlled glow. */
export function CharacterArtwork({
  src,
  alt,
  tone = "arcane-blue",
  className,
}: CharacterArtworkProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)]/70 bg-[var(--ds-bg-base)]",
        className
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, 240px"
        unoptimized
        className="object-cover object-center"
      />
      <MagicGlow tone={tone} intensity="subtle" position="center" />
      <ArtworkOverlay direction="right" scrim="light" />
    </div>
  );
}
