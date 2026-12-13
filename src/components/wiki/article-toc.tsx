"use client";

import { useState } from "react";
import { ArrowUp, ChevronDown, List } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ArticleTocItem {
  id: string;
  text: string;
}

export interface ArticleTocProps {
  items: ArticleTocItem[];
}

/**
 * Collapsible mobile-friendly article table of contents with >= 40px tap targets
 * and a compact back-to-top anchor button.
 */
export function ArticleToc({ items }: ArticleTocProps) {
  const [open, setOpen] = useState(false);

  if (items.length === 0) {
    return null;
  }

  return (
    <nav
      data-testid="wiki-article-toc"
      aria-label="文章章节目录"
      className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 sm:p-4 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="flex min-h-[40px] min-w-0 flex-1 items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs sm:text-sm font-semibold text-zinc-100 hover:bg-zinc-800/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <List className="h-4 w-4 shrink-0 text-amber-400" aria-hidden />
            <span className="truncate">章节目录（{items.length} 节）</span>
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-zinc-400 transition-transform",
              open && "rotate-180"
            )}
            aria-hidden
          />
        </button>

        <a
          href="#top"
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-amber-500/50 hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <ArrowUp className="h-3.5 w-3.5" aria-hidden />
          <span>顶部</span>
        </a>
      </div>

      {open ? (
        <ol className="grid gap-1.5 border-t border-zinc-800/80 pt-2.5 sm:grid-cols-2">
          {items.map((item, idx) => (
            <li key={item.id} className="min-w-0">
              <a
                href={`#${item.id}`}
                className="flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-800/80 bg-zinc-950/70 px-3 py-2 text-xs text-zinc-200 hover:border-amber-500/50 hover:text-amber-300 transition-colors break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <span className="shrink-0 tabular-nums text-amber-400/80">{idx + 1}.</span>
                <span className="min-w-0 break-words leading-snug">{item.text}</span>
              </a>
            </li>
          ))}
        </ol>
      ) : null}
    </nav>
  );
}
