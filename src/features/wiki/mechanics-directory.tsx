"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Filter, RotateCcw, Tag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  WIKI_CATEGORIES,
  WIKI_CATEGORY_LABELS,
  type WikiArticle,
  type WikiCategory,
} from "@/domain/wiki";

export interface MechanicsDirectoryProps {
  articles: WikiArticle[];
}

/** Mobile-first filterable directory of published PoE2 mechanics articles (v0.2.0). */
export function MechanicsDirectory({ articles }: MechanicsDirectoryProps) {
  const [selectedCategory, setSelectedCategory] = useState<"all" | WikiCategory>("all");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const article of articles) {
      for (const tag of article.frontmatter.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
      .map(([tag]) => tag);
  }, [articles]);

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      if (selectedCategory !== "all" && article.frontmatter.category !== selectedCategory) {
        return false;
      }
      if (selectedTag && !article.frontmatter.tags.includes(selectedTag)) {
        return false;
      }
      return true;
    });
  }, [articles, selectedCategory, selectedTag]);

  const hasActiveFilter = selectedCategory !== "all" || selectedTag !== null;

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedTag(null);
  };

  const renderCategoryButtons = () => (
    <div className="flex flex-wrap gap-2" role="group" aria-label="按机制分类筛选">
      <Button
        type="button"
        size="sm"
        variant={selectedCategory === "all" ? "default" : "outline"}
        data-testid="category-filter-all"
        onClick={() => setSelectedCategory("all")}
        className="h-auto min-h-[36px] sm:min-h-[32px] py-1.5"
      >
        全部 ({articles.length})
      </Button>
      {WIKI_CATEGORIES.map((category) => {
        const count = articles.filter((a) => a.frontmatter.category === category).length;
        return (
          <Button
            key={category}
            type="button"
            size="sm"
            variant={selectedCategory === category ? "default" : "outline"}
            data-testid={`category-filter-${category}`}
            onClick={() => setSelectedCategory(category)}
            className="h-auto min-h-[36px] sm:min-h-[32px] py-1.5"
          >
            {WIKI_CATEGORY_LABELS[category]} ({count})
          </Button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Mobile filter drawer toggle + quick status */}
      <div className="flex flex-wrap items-center justify-between gap-2 md:hidden">
        <Button
          type="button"
          size="sm"
          variant="outline"
          data-testid="mobile-filter-toggle"
          aria-expanded={mobileFiltersOpen}
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          className="h-auto min-h-[40px] py-2"
        >
          {mobileFiltersOpen ? (
            <X className="h-4 w-4" aria-hidden />
          ) : (
            <Filter className="h-4 w-4 text-amber-400" aria-hidden />
          )}
          <span>{mobileFiltersOpen ? "收起筛选" : "筛选分类与标签"}</span>
        </Button>

        {hasActiveFilter ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={resetFilters}
            className="h-auto min-h-[40px] py-2"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            <span>重置</span>
          </Button>
        ) : null}
      </div>

      {/* Responsive filter panel (always visible >= md, drawer on mobile) */}
      <section
        data-testid="filter-panel"
        className={`rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5 space-y-3 ${
          mobileFiltersOpen ? "block" : "hidden md:block"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-zinc-400">机制分类</span>
          {hasActiveFilter ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              data-testid="reset-wiki-filters"
              onClick={resetFilters}
              className="h-auto min-h-[36px] sm:min-h-[32px] px-2.5 py-1 text-xs"
            >
              <RotateCcw className="h-3 w-3" aria-hidden />
              <span>清除筛选</span>
            </Button>
          ) : null}
        </div>

        {renderCategoryButtons()}

        {allTags.length > 0 ? (
          <div className="space-y-2 border-t border-zinc-800 pt-3">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400">
              <Tag className="h-3 w-3 text-amber-400" aria-hidden />
              <span>常用标签</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {allTags.slice(0, 14).map((tag) => {
                const active = selectedTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTag(active ? null : tag)}
                    className={`inline-flex min-h-[36px] sm:min-h-[32px] items-center rounded-full border px-3 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      active
                        ? "border-amber-400 bg-amber-500/20 text-amber-200"
                        : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-500"
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </section>

      <div className="flex items-center justify-between text-xs text-zinc-400">
        <span data-testid="mechanics-result-count">
          共显示 {filteredArticles.length} / {articles.length} 篇已核实机制词条
        </span>
      </div>

      {/* Article cards */}
      {filteredArticles.length === 0 ? (
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 text-center space-y-2">
          <p className="text-sm text-zinc-300">当前筛选条件下暂无匹配的机制词条。</p>
          <Button type="button" size="sm" variant="outline" onClick={resetFilters}>
            查看全部词条
          </Button>
        </section>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2" data-testid="mechanics-article-list">
          {filteredArticles.map((article) => {
            const fm = article.frontmatter;
            return (
              <Link
                key={fm.id}
                href={`/wiki/${fm.id}`}
                data-testid={`wiki-card-${fm.id}`}
                className="group flex min-w-0 flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5 transition-colors hover:border-amber-500/50 hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 break-words"
              >
                <div className="min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 font-medium text-amber-300">
                      {WIKI_CATEGORY_LABELS[fm.category]}
                    </span>
                    <span className="shrink-0 whitespace-nowrap rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-emerald-300">
                      PoE2 {fm.gameVersion} · 已核实
                    </span>
                  </div>

                  <div className="min-w-0 space-y-0.5">
                    <h2 className="text-lg font-semibold leading-snug text-zinc-100 group-hover:text-amber-300 break-words">
                      {fm.title}
                    </h2>
                    {fm.englishTitle ? (
                      <p className="text-xs leading-relaxed text-zinc-400 break-words">
                        {fm.englishTitle}
                      </p>
                    ) : null}
                  </div>

                  <p className="text-sm text-zinc-300 leading-relaxed break-words">{fm.summary}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-zinc-800/80 pt-3 text-xs text-zinc-400">
                  <div className="flex min-w-0 flex-wrap gap-1.5">
                    {fm.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-zinc-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="shrink-0 font-medium text-amber-400">阅读详情 →</span>
                </div>
              </Link>
            );
          })}
        </section>
      )}
    </div>
  );
}
