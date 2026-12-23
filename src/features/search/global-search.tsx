"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type MiniSearch from "minisearch";
import { AlertTriangle, BookOpen, GitFork, Search, Sparkles, Swords, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  buildHighlightTerms,
  loadMiniSearchIndex,
  runUnifiedSearch,
  splitHighlightSegments,
  type SearchDocument,
  type SearchDocumentKind,
  type SearchIndexPayload,
} from "@/domain/search";

function HighlightedText({ text, terms }: { text: string; terms: readonly string[] }) {
  const segments = splitHighlightSegments(text, terms);
  return (
    <>
      {segments.map((seg, idx) =>
        seg.highlighted ? (
          <mark
            key={`${idx}-${seg.text}`}
            data-testid="search-highlight"
            className="rounded-[var(--ds-radius-xs)] bg-[var(--ds-gold-primary)]/25 px-0.5 text-[var(--ds-gold-bright)]"
          >
            {seg.text}
          </mark>
        ) : (
          <React.Fragment key={`${idx}-${seg.text}`}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
}

export interface GlobalSearchProps {
  initialQuery?: string;
  initialKind?: "all" | SearchDocumentKind;
}

const EXAMPLE_QUERIES = ["能量护盾", "ES", "冻结", "狂热誓言", "泰坦", "Zealot's Oath", "护甲"];

/** Client-side MiniSearch unified search UI covering Mechanics Wiki + PoE2 1.0.0 nodes (v0.3.0). */
export function GlobalSearch({ initialQuery = "", initialKind = "all" }: GlobalSearchProps) {
  const [query, setQuery] = useState(initialQuery);
  const [kindFilter, setKindFilter] = useState<"all" | SearchDocumentKind>(initialKind);
  const [miniSearch, setMiniSearch] = useState<MiniSearch<SearchDocument> | null>(null);
  const [indexMeta, setIndexMeta] = useState<{
    wikiCount: number;
    nodeCount: number;
    ascendancyNodeCount: number;
    skillCount?: number;
    itemCount?: number;
    totalCount: number;
    gameVersion: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/search/index")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status} loading search index`);
        }
        return (await response.json()) as SearchIndexPayload;
      })
      .then((payload) => {
        if (cancelled) return;
        const loaded = loadMiniSearchIndex(payload.indexJson);
        setMiniSearch(loaded);
        setIndexMeta({
          wikiCount: payload.wikiCount,
          nodeCount: payload.nodeCount,
          ascendancyNodeCount: payload.ascendancyNodeCount,
          skillCount: payload.skillCount,
          itemCount: payload.itemCount,
          totalCount: payload.totalCount,
          gameVersion: payload.gameVersion,
        });
        setLoadError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : String(err));
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const searchResponse = useMemo(() => {
    if (!miniSearch) {
      return { query: query.trim(), matchedSynonyms: [], totalHits: 0, items: [] };
    }
    return runUnifiedSearch(miniSearch, query, { kind: kindFilter, limit: 30 });
  }, [kindFilter, miniSearch, query]);

  const highlightTerms = useMemo(
    () => buildHighlightTerms(searchResponse.query, searchResponse.matchedSynonyms),
    [searchResponse.matchedSynonyms, searchResponse.query]
  );

  const syncSearchUrl = (nextQuery: string, nextKind: "all" | SearchDocumentKind) => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (nextQuery.trim()) {
      params.set("q", nextQuery.trim());
    }
    if (nextKind !== "all") {
      params.set("type", nextKind);
    }
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `/search?${qs}` : "/search");
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    syncSearchUrl(nextQuery, kindFilter);
  };

  const handleKindChange = (nextKind: "all" | SearchDocumentKind) => {
    setKindFilter(nextKind);
    syncSearchUrl(query, nextKind);
  };

  return (
    <div className="space-y-5">
      {/* Search bar + filter controls */}
      <section className="rounded-[var(--ds-radius-md)] border border-[var(--ds-gold-border)]/70 bg-[var(--ds-bg-panel)] p-4 sm:p-5 space-y-3.5 sm:space-y-4 shadow-[var(--ds-shadow-panel)]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs leading-relaxed text-[var(--ds-text-muted)]">
          {loading ? (
            <span data-testid="search-index-loading" className="text-sky-300 break-words">
              正在加载 PoE2 1.0.0 全量搜索索引...
            </span>
          ) : indexMeta ? (
            <span data-testid="search-index-ready" className="text-emerald-300 break-words">
              索引已就绪：已审核百科 {indexMeta.wikiCount} 篇 + 主树节点 {indexMeta.nodeCount} 个 +
              升华节点 {indexMeta.ascendancyNodeCount} 个
              {typeof indexMeta.skillCount === "number"
                ? ` + 技能宝石 ${indexMeta.skillCount} 颗`
                : ""}
              {typeof indexMeta.itemCount === "number" ? ` + 装备 ${indexMeta.itemCount} 件` : ""}
              （PoE2 {indexMeta.gameVersion}）
            </span>
          ) : null}
        </div>

        <div className="relative flex items-center gap-2">
          <Search
            className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--ds-gold-primary)]/80"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="输入中文术语、简称（如 ES / CI）、英文名或天赋节点（如 狂热誓言 / Zealot's Oath）..."
            aria-label="全局搜索关键词"
            data-testid="global-search-input"
            className="min-h-[44px] w-full rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-input)] py-2.5 pl-9 pr-11 text-sm text-[var(--ds-text-primary)] placeholder:text-[var(--ds-text-muted)] focus:border-[var(--ds-gold-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ds-gold-primary)]"
          />
          {query ? (
            <button
              type="button"
              aria-label="清空搜索词"
              onClick={() => handleQueryChange("")}
              className="absolute right-1.5 inline-flex h-9 w-9 items-center justify-center rounded-[var(--ds-radius-sm)] text-[var(--ds-text-muted)] hover:bg-[var(--ds-bg-hover)] hover:text-[var(--ds-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-gold-primary)]"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          ) : null}
        </div>

        {/* Type filter */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
          <div
            className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
            role="group"
            aria-label="按内容类型筛选"
          >
            <Button
              type="button"
              size="sm"
              variant={kindFilter === "all" ? "default" : "outline"}
              data-testid="search-kind-all"
              onClick={() => handleKindChange("all")}
              className="shrink-0 min-h-[40px] sm:min-h-[36px] rounded-[var(--ds-radius-sm)]"
            >
              全部范围
            </Button>
            <Button
              type="button"
              size="sm"
              variant={kindFilter === "wiki" ? "default" : "outline"}
              data-testid="search-kind-wiki"
              onClick={() => handleKindChange("wiki")}
              className="shrink-0 min-h-[40px] sm:min-h-[36px] rounded-[var(--ds-radius-sm)]"
            >
              机制百科
            </Button>
            <Button
              type="button"
              size="sm"
              variant={kindFilter === "passive_node" ? "default" : "outline"}
              data-testid="search-kind-passive"
              onClick={() => handleKindChange("passive_node")}
              className="shrink-0 min-h-[40px] sm:min-h-[36px] rounded-[var(--ds-radius-sm)]"
            >
              主树节点
            </Button>
            <Button
              type="button"
              size="sm"
              variant={kindFilter === "ascendancy_node" ? "default" : "outline"}
              data-testid="search-kind-ascendancy"
              onClick={() => handleKindChange("ascendancy_node")}
              className="shrink-0 min-h-[40px] sm:min-h-[36px] rounded-[var(--ds-radius-sm)]"
            >
              升华节点
            </Button>
            <Button
              type="button"
              size="sm"
              variant={kindFilter === "skill_gem" ? "default" : "outline"}
              data-testid="search-kind-skill"
              onClick={() => handleKindChange("skill_gem")}
              className="shrink-0 min-h-[40px] sm:min-h-[36px] rounded-[var(--ds-radius-sm)]"
            >
              技能宝石
            </Button>
            <Button
              type="button"
              size="sm"
              variant={kindFilter === "item" ? "default" : "outline"}
              data-testid="search-kind-item"
              onClick={() => handleKindChange("item")}
              className="shrink-0 min-h-[40px] sm:min-h-[36px] rounded-[var(--ds-radius-sm)]"
            >
              装备图鉴
            </Button>
          </div>

          {/* Example quick queries */}
          <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs sm:flex-wrap sm:overflow-visible sm:pb-0">
            <span className="shrink-0 text-[var(--ds-text-muted)]">快捷示例：</span>
            {EXAMPLE_QUERIES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => handleQueryChange(sample)}
                className="inline-flex min-h-[36px] sm:min-h-[28px] shrink-0 items-center rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-input)] px-3 py-1 text-[var(--ds-text-secondary)] hover:border-[var(--ds-gold-primary)] hover:text-[var(--ds-gold-bright)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-gold-primary)]"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      </section>

      {loadError ? (
        <section
          role="alert"
          className="flex items-center gap-2 rounded-[var(--ds-radius-md)] border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
          <span>搜索索引加载失败：{loadError}</span>
        </section>
      ) : null}

      {/* Synonym / bilingual recall indicator */}
      {searchResponse.matchedSynonyms.length > 0 ? (
        <div
          data-testid="search-synonyms"
          className="flex flex-wrap items-center gap-1.5 rounded-[var(--ds-radius-md)] border border-[var(--ds-gold-border)] bg-[var(--ds-gold-dark)]/40 px-4 py-2.5 text-xs text-[var(--ds-gold-bright)]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--ds-gold-primary)] shrink-0" aria-hidden />
          <span>已自动扩展双语/简称同义词：</span>
          {searchResponse.matchedSynonyms.map((term) => (
            <span
              key={term}
              className="rounded-[var(--ds-radius-xs)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-base)] px-2 py-0.5 text-[var(--ds-gold-primary)]"
            >
              {term}
            </span>
          ))}
        </div>
      ) : null}

      {/* Results / Empty states */}
      {!query.trim() ? (
        <section className="rounded-[var(--ds-radius-md)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] p-6 text-sm text-[var(--ds-text-secondary)] space-y-2 shadow-[var(--ds-shadow-panel)]">
          <p className="font-[family-name:var(--ds-font-display)] font-medium text-[var(--ds-gold-bright)]">
            支持中英双语分词与常用简称召回
          </p>
          <p className="text-[var(--ds-text-muted)] leading-relaxed">
            可输入中文概念（如“能量护盾”“冻结”“感电”“眩晕”）、英文简称（如{" "}
            <code className="text-[var(--ds-gold-primary)]">ES</code>
            ）或关键基石中英文名称（如“狂热誓言”或{" "}
            <code className="text-[var(--ds-gold-primary)]">Zealot&apos;s Oath</code>
            ），搜索结果会直接跳转至对应百科详情或天赋树画布定位。
          </p>
        </section>
      ) : loading ? (
        <section className="rounded-[var(--ds-radius-md)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] p-6 text-sm text-[var(--ds-text-muted)]">
          正在等待搜索索引初始化...
        </section>
      ) : searchResponse.items.length === 0 ? (
        <section
          data-testid="global-search-empty"
          className="rounded-[var(--ds-radius-md)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] p-6 text-center space-y-2 shadow-[var(--ds-shadow-panel)]"
        >
          <p className="text-sm font-medium text-[var(--ds-text-primary)]">
            未找到与 “{searchResponse.query}” 匹配的内容
          </p>
          <p className="text-xs text-[var(--ds-text-muted)]">
            请尝试缩短关键词、使用英文原名或切换上方“全部范围”筛选。
          </p>
        </section>
      ) : (
        <section className="space-y-3">
          <p className="text-xs text-[var(--ds-text-muted)]" data-testid="global-search-count">
            共找到 {searchResponse.totalHits} 条相关结果（展示前 {searchResponse.items.length} 条）
          </p>
          <ul className="space-y-2.5" data-testid="global-search-results">
            {searchResponse.items.map((item) => {
              const isWiki = item.kind === "wiki";
              const isAscendancy = item.kind === "ascendancy_node";
              const isSkill = item.kind === "skill_gem";
              const isItem = item.kind === "item";
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    data-testid={`search-result-${item.id}`}
                    className="block min-w-0 break-words rounded-[var(--ds-radius-md)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-card)] p-4 sm:p-5 shadow-[var(--ds-shadow-card)] transition-all hover:border-[var(--ds-gold-primary)] hover:bg-[var(--ds-bg-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-gold-primary)] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span
                        className={`inline-flex max-w-full items-center gap-1 rounded-[var(--ds-radius-badge)] border px-2.5 py-0.5 font-medium break-words ${
                          isWiki
                            ? "border-[var(--ds-gold-border)] bg-[var(--ds-gold-dark)]/60 text-[var(--ds-gold-bright)]"
                            : isAscendancy
                              ? "border-violet-500/40 bg-violet-500/15 text-violet-300"
                              : isSkill
                                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                                : isItem
                                  ? "border-orange-500/40 bg-orange-500/15 text-orange-300"
                                  : "border-sky-500/40 bg-sky-500/15 text-sky-300"
                        }`}
                      >
                        {isWiki ? (
                          <BookOpen className="h-3 w-3 shrink-0" aria-hidden />
                        ) : isSkill ? (
                          <Sparkles className="h-3 w-3 shrink-0" aria-hidden />
                        ) : isItem ? (
                          <Swords className="h-3 w-3 shrink-0" aria-hidden />
                        ) : (
                          <GitFork className="h-3 w-3 shrink-0" aria-hidden />
                        )}
                        {isWiki
                          ? `机制百科 · ${item.category}`
                          : isAscendancy
                            ? `升华节点 · ${item.category}`
                            : isSkill
                              ? `技能图鉴 · ${item.category}`
                              : isItem
                                ? `装备 · ${item.category}`
                                : `主树节点 · ${item.category}`}
                      </span>
                      <span className="shrink-0 text-[var(--ds-text-muted)]">
                        PoE2 {item.gameVersion}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <h2 className="min-w-0 break-words font-[family-name:var(--ds-font-display)] text-base font-semibold leading-snug text-[var(--ds-text-primary)]">
                        <HighlightedText text={item.title} terms={highlightTerms} />
                      </h2>
                      {item.subtitle ? (
                        <span className="min-w-0 break-words text-xs text-[var(--ds-text-muted)]">
                          <HighlightedText text={item.subtitle} terms={highlightTerms} />
                        </span>
                      ) : null}
                    </div>

                    <p className="min-w-0 break-words text-xs sm:text-sm text-[var(--ds-text-secondary)] leading-relaxed line-clamp-2">
                      <HighlightedText text={item.summary} terms={highlightTerms} />
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
