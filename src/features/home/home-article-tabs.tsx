"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { WIKI_CATEGORIES, WIKI_CATEGORY_LABELS, type WikiCategory } from "@/domain/wiki";
import { cn } from "@/lib/utils";

export interface HomeArticlePreview {
  id: string;
  title: string;
  englishTitle?: string;
  summary: string;
  category: WikiCategory;
  gameVersion: string;
  tags: string[];
}

export interface HomeArticleTabsProps {
  articles: HomeArticlePreview[];
}

/**
 * Observation Hub inspired tabbed article grid for verified PoE2 mechanism guides.
 */
export function HomeArticleTabs({ articles }: HomeArticleTabsProps) {
  const [activeCategory, setActiveCategory] = useState<"all" | WikiCategory>("all");

  const tabs = useMemo(() => {
    const counts = new Map<WikiCategory, number>();
    for (const article of articles) {
      counts.set(article.category, (counts.get(article.category) ?? 0) + 1);
    }
    return [
      { key: "all" as const, label: "全部词条", count: articles.length },
      ...WIKI_CATEGORIES.filter((cat) => (counts.get(cat) ?? 0) > 0).map((cat) => ({
        key: cat,
        label: WIKI_CATEGORY_LABELS[cat],
        count: counts.get(cat) ?? 0,
      })),
    ];
  }, [articles]);

  const filtered = useMemo(() => {
    if (activeCategory === "all") return articles;
    return articles.filter((a) => a.category === activeCategory);
  }, [activeCategory, articles]);

  return (
    <div className="space-y-3.5">
      {/* Horizontal category tabs with antique-gold underline ornament */}
      <div
        role="tablist"
        aria-label="首页机制分类筛选"
        className="flex flex-nowrap items-center gap-4 overflow-x-auto no-scrollbar border-b border-white/10 pb-0.5"
      >
        {tabs.map((tab) => {
          const active = activeCategory === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`home-category-tab-${tab.key}`}
              onClick={() => setActiveCategory(tab.key)}
              className={cn(
                "relative inline-flex min-h-[38px] shrink-0 items-center gap-1.5 pb-2 text-xs sm:text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d3bc8e] rounded-t-sm",
                active ? "text-[#e6d2aa]" : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              {active ? (
                <span aria-hidden className="text-[9px] text-[#d3bc8e]">
                  ◆
                </span>
              ) : null}
              <span>{tab.label}</span>
              <span className="text-[11px] tabular-nums text-zinc-500">({tab.count})</span>
              {active ? (
                <span
                  aria-hidden
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[#d3bc8e]"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Article cards */}
      <div className="grid gap-3 sm:grid-cols-2">
        {filtered.map((article) => (
          <Link
            key={article.id}
            href={`/wiki/${article.id}`}
            data-testid={`home-article-card-${article.id}`}
            className="group min-w-0 flex flex-col justify-between rounded-xl border border-white/10 bg-[#1e1e24] p-4 transition-all hover:border-[#d3bc8e]/55 hover:bg-[#242630] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d3bc8e] space-y-2.5"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#684d2f]/70 bg-[#2b2417]/70 px-2.5 py-0.5 text-[11px] font-medium text-[#d3bc8e]">
                  <span aria-hidden className="text-[8px]">
                    ◆
                  </span>
                  {WIKI_CATEGORY_LABELS[article.category]}
                </span>
                <span className="text-[11px] tabular-nums text-zinc-400">
                  PoE2 {article.gameVersion}
                </span>
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-zinc-100 break-words group-hover:text-[#e6d2aa]">
                  {article.title}
                </h3>
                {article.englishTitle ? (
                  <p className="text-[11px] text-zinc-400 break-words">{article.englishTitle}</p>
                ) : null}
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed line-clamp-2 break-words">
                {article.summary}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-white/5 pt-2 text-[11px]">
              <span className="truncate text-zinc-400">
                {article.tags
                  .slice(0, 3)
                  .map((t) => `#${t}`)
                  .join(" · ")}
              </span>
              <span className="shrink-0 font-medium text-[#d3bc8e] group-hover:text-[#e6d2aa]">
                阅读 →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
