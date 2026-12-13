import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface OrnateNoticeBoxProps extends React.HTMLAttributes<HTMLElement> {
  title: string;
  children: React.ReactNode;
}

/**
 * Vaal Codex / Observation Hub inspired double-gold corner-accent notice container.
 * Uses strictly dark charcoal surfaces for crisp readability across themes.
 */
export function OrnateNoticeBox({ title, children, className, ...rest }: OrnateNoticeBoxProps) {
  return (
    <section
      className={cn("relative rounded-xl codex-ornate-box p-4 sm:p-5 space-y-3", className)}
      {...rest}
    >
      {/* 4 subtle antique-gold corner ornaments */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-1.5 left-1.5 h-2 w-2 border-t border-l border-[#d3bc8e]/70"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 border-t border-r border-[#d3bc8e]/70"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-1.5 left-1.5 h-2 w-2 border-b border-l border-[#d3bc8e]/70"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-1.5 right-1.5 h-2 w-2 border-b border-r border-[#d3bc8e]/70"
      />

      <header className="flex items-center justify-center gap-2 border-b border-[#684d2f]/40 pb-2 text-center">
        <span aria-hidden className="text-[10px] text-[#d3bc8e]/80">
          ◆
        </span>
        <h2 className="text-sm font-semibold tracking-wide text-[#e6d2aa]">{title}</h2>
        <span aria-hidden className="text-[10px] text-[#d3bc8e]/80">
          ◆
        </span>
      </header>

      <div className="space-y-2 text-xs leading-relaxed text-zinc-200">{children}</div>
    </section>
  );
}

export interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  moreHref?: string;
  moreLabel?: string;
  className?: string;
}

/** Observation Hub inspired section title row with gold icon medallion and optional "更多内容 >" CTA. */
export function SectionHeading({
  title,
  subtitle,
  icon: Icon,
  moreHref,
  moreLabel = "更多内容",
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-2", className)}>
      <div className="flex items-center gap-2.5 min-w-0">
        {Icon ? (
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#684d2f]/70 bg-[#2b2417] text-[#d3bc8e]">
            <Icon className="h-3.5 w-3.5" aria-hidden />
          </span>
        ) : (
          <span aria-hidden className="text-xs text-[#d3bc8e]">
            ◆
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-semibold tracking-tight text-zinc-100">
            {title}
          </h2>
          {subtitle ? <p className="text-xs text-zinc-400">{subtitle}</p> : null}
        </div>
      </div>

      {moreHref ? (
        <Link
          href={moreHref}
          className="inline-flex min-h-[32px] shrink-0 items-center gap-0.5 rounded-full px-2 text-xs font-medium text-[#d3bc8e] transition-colors hover:bg-[#d3bc8e]/10 hover:text-[#e6d2aa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d3bc8e]"
        >
          <span>{moreLabel}</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}
