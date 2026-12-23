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
        className="h-auto min-h-[36px] sm:min-h-[32px] rounded-[var(--ds-radius-sm)] py-1.5"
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
            className="h-auto min-h-[36px] sm:min-h-[32px] rounded-[var(--ds-radius-sm)] py-1.5"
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
          className="h-auto min-h-[40px] rounded-[var(--ds-radius-sm)] py-2"
        >
          {mobileFiltersOpen ? (
            <X className="h-4 w-4" aria-hidden />
          ) : (
            <Filter className="h-4 w-4 text-[var(--ds-gold-primary)]" aria-hidden />
          )}
          <span>{mobileFiltersOpen ? "收起筛选" : "筛选分类与标签"}</span>
        </Button>

        {hasActiveFilter ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={resetFilters}
            className="h-auto min-h-[40px] rounded-[var(--ds-radius-sm)] py-2"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            <span>重置</span>
          </Button>
        ) : null}
      </div>

      {/* Responsive filter panel (always visible >= md, drawer on mobile) */}
      <section
        data-testid="filter-panel"
        className={`rounded-[var(--ds-radius-md)] border border-[var(--ds-gold-border)]/70 bg-[var(--ds-bg-panel)] p-4 sm:p-5 space-y-3 shadow-[var(--ds-shadow-panel)] ${
          mobileFiltersOpen ? "block" : "hidden md:block"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[var(--ds-text-muted)]">机制分类</span>
          {hasActiveFilter ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              data-testid="reset-wiki-filters"
              onClick={resetFilters}
              className="h-auto min-h-[36px] sm:min-h-[32px] rounded-[var(--ds-radius-sm)] px-2.5 py-1 text-xs"
            >
              <RotateCcw className="h-3 w-3" aria-hidden />
              <span>清除筛选</span>
            </Button>
          ) : null}
        </div>

        {renderCategoryButtons()}

        {allTags.length > 0 ? (
          <div className="space-y-2 border-t border-[var(--ds-border-subtle)] pt-3">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ds-text-muted)]">
              <Tag className="h-3 w-3 text-[var(--ds-gold-primary)]" aria-hidden />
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
                    className={`inline-flex min-h-[36px] sm:min-h-[32px] items-center rounded-[var(--ds-radius-sm)] border px-3 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-gold-primary)] ${
                      active
                        ? "border-[var(--ds-gold-primary)] bg-[var(--ds-gold-dark)]/75 text-[var(--ds-gold-bright)]"
                        : "border-[var(--ds-border-default)] bg-[var(--ds-bg-input)] text-[var(--ds-text-secondary)] hover:border-[var(--ds-gold-border)] hover:text-[var(--ds-gold-bright)]"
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

      <div className="flex items-center justify-between text-xs text-[var(--ds-text-muted)]">
        <span data-testid="mechanics-result-count">
          共显示 {filteredArticles.length} / {articles.length} 篇已核实机制词条
        </span>
      </div>

      {/* Article cards */}
      {filteredArticles.length === 0 ? (
        <section className="rounded-[var(--ds-radius-md)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] p-6 text-center space-y-2 shadow-[var(--ds-shadow-panel)]">
          <p className="text-sm text-[var(--ds-text-secondary)]">
            当前筛选条件下暂无匹配的机制词条。
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={resetFilters}
            className="rounded-[var(--ds-radius-sm)]"
          >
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
                className="group flex min-w-0 flex-col justify-between rounded-[var(--ds-radius-md)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-card)] p-4 sm:p-5 shadow-[var(--ds-shadow-card)] transition-all hover:border-[var(--ds-gold-primary)] hover:bg-[var(--ds-bg-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-gold-primary)] break-words"
              >
                <div className="min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="rounded-[var(--ds-radius-badge)] border border-[var(--ds-gold-border)] bg-[var(--ds-gold-dark)]/60 px-2.5 py-0.5 font-medium text-[var(--ds-gold-bright)]">
                      {WIKI_CATEGORY_LABELS[fm.category]}
                    </span>
                    <span className="shrink-0 whitespace-nowrap rounded-[var(--ds-radius-badge)] border border-emerald-500/35 bg-emerald-950/50 px-2.5 py-0.5 text-emerald-300">
                      PoE2 {fm.gameVersion} · 已核实
                    </span>
                  </div>

                  <div className="min-w-0 space-y-0.5">
                    <h2 className="font-[family-name:var(--ds-font-display)] text-lg font-semibold leading-snug text-[var(--ds-text-primary)] group-hover:text-[var(--ds-gold-bright)] break-words">
                      {fm.title}
                    </h2>
                    {fm.englishTitle ? (
                      <p className="text-xs leading-relaxed text-[var(--ds-text-muted)] break-words">
                        {fm.englishTitle}
                      </p>
                    ) : null}
                  </div>

                  <p className="text-sm text-[var(--ds-text-secondary)] leading-relaxed break-words">
                    {fm.summary}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--ds-border-subtle)] pt-3 text-xs text-[var(--ds-text-muted)]">
                  <div className="flex min-w-0 flex-wrap gap-1.5">
                    {fm.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-base)] px-2 py-0.5 text-[var(--ds-text-muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="shrink-0 font-medium text-[var(--ds-gold-primary)] group-hover:text-[var(--ds-gold-bright)]">
                    阅读详情 →
                  </span>
                </div>
              </Link>
            );
          })}
        </section>
      )}
    </div>
  );
}
