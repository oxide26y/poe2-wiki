"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Compass, Flame, GitFork, Layers, Shield, Sparkles, Star } from "lucide-react";
import { WIKI_CATEGORIES, WIKI_CATEGORY_LABELS, type WikiCategory } from "@/domain/wiki";
import type { HomeArticlePreview } from "@/features/home/home-article-tabs";
import {
  GameBadge,
  GameTabs,
  OrnateButton,
  OrnatePanel,
  Tag,
  type GameTabItem,
} from "../components";
import { DesktopAppShell, WorkspaceGrid } from "../layout";
import { DatabaseEntryGrid } from "./database-entry-grid";
import { FeaturedBuildBanner } from "./featured-build-banner";
import { SeasonHeroBanner } from "./season-hero-banner";
import { SectionHeader } from "./section-header";

export interface WebHomepageStats {
  nodeCount: number;
  edgeCount: number;
  classCount: number;
  ascendancyCount: number;
  ascendancyNodeCount: number;
  skillCount: number;
  itemCount: number;
  articleCount: number;
}

export interface WebHomepageProps {
  gameVersion: string;
  stats: WebHomepageStats;
  articles: HomeArticlePreview[];
  previewMode?: boolean;
}

const HOT_PLANNER_LINKS = [
  {
    title: "狂热誓言 Zealot's Oath",
    sub: "主树基石 #52 · 过量生命再生转护盾",
    href: "/passive-tree?node=52",
    dotColor: "var(--ds-route-a)",
  },
  {
    title: "异灵之体 Chaos Inoculation",
    sub: "主树基石 #56349 · 免疫混沌与流血",
    href: "/passive-tree?node=56349",
    dotColor: "var(--ds-route-b)",
  },
  {
    title: "泰坦升华天赋盘 (Titan)",
    sub: "战士升华 Warrior1 · 碎颅重击体系",
    href: "/passive-tree?asc=Warrior1",
    dotColor: "var(--ds-route-c)",
  },
  {
    title: "时空术士 (Chronomancer)",
    sub: "魔巫升华 Sorceress2 · 冷却与时停",
    href: "/passive-tree?asc=Sorceress2",
    dotColor: "var(--ds-route-d)",
  },
] as const;

const WORKBENCH_BOOKMARKS = [
  { name: "职业与 26 升华总览", href: "/classes", tag: "12 职业" },
  { name: "主动与辅助技能图鉴", href: "/skills", tag: "技能宝石" },
  { name: "底材与传奇装备图鉴", href: "/items", tag: "装备词缀" },
  { name: "官方 4,481 节点天赋树", href: "/passive-tree", tag: "路径规划" },
] as const;

/** HOME-010: Complete responsive Web PC + Mobile Web Homepage assembled inside DesktopAppShell with real repository data. */
export function WebHomepage({
  gameVersion,
  stats,
  articles,
  previewMode = false,
}: WebHomepageProps) {
  const [activeCategory, setActiveCategory] = useState<"all" | WikiCategory>("all");
  const [analysisWidth, setAnalysisWidth] = useState(256);

  const tabItems: GameTabItem[] = useMemo(() => {
    const counts = new Map<WikiCategory, number>();
    for (const article of articles) {
      counts.set(article.category, (counts.get(article.category) ?? 0) + 1);
    }
    return [
      { value: "all", label: "全部词条", count: articles.length },
      ...WIKI_CATEGORIES.filter((cat) => (counts.get(cat) ?? 0) > 0).map((cat) => ({
        value: cat,
        label: WIKI_CATEGORY_LABELS[cat],
        count: counts.get(cat) ?? 0,
      })),
    ];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    if (activeCategory === "all") return articles;
    return articles.filter((article) => article.category === activeCategory);
  }, [activeCategory, articles]);

  const statsLine = `${stats.nodeCount.toLocaleString()} 天赋节点 · ${stats.classCount} 职业 / ${stats.ascendancyCount} 升华 · ${stats.skillCount.toLocaleString()} 技能 · ${stats.itemCount.toLocaleString()} 装备`;

  return (
    <div data-testid="home-010">
      <DesktopAppShell
        activeHref="/"
        headerProps={{
          title: `流放之路 2 Wiki · PoE2 ${gameVersion}`,
          subtitle: "中文机制百科 · 双语全局检索 · 4,481 节点天赋树规划工作台（Web 版）",
          eyebrow: previewMode
            ? "SPRINT 04 · WEB PC HOMEPAGE PREVIEW"
            : "PATH OF EXILE 2 · WEB EDITION",
          badgeText: `${stats.articleCount} 篇已核实机制词条`,
          searchProps: {
            placeholder: "检索机制、技能、装备、职业或基石（如 ES / 狂热誓言）...",
            actionLabel: "搜索",
          },
          actions: (
            <Link href="/passive-tree">
              <OrnateButton
                variant="secondary"
                size="sm"
                leftIcon={<GitFork className="h-3.5 w-3.5" />}
              >
                天赋规划器
              </OrnateButton>
            </Link>
          ),
        }}
        footerProps={{
          versionLabel: `PoE2 Wiki · Web PC V1.0 · PoE2 ${gameVersion}`,
        }}
      >
        <div className="flex flex-col gap-5">
          {/* HOME-001 + HOME-002 + HOME-003: Season / Version Hero Banner */}
          <div data-testid="home-001">
            <SeasonHeroBanner
              badgeLabel={`PoE2 ${gameVersion} 官方导出已核实`}
              title="星界工作台 · 中文百科与构筑门户"
              subtitle={`面向 PC 桌面浏览器与移动 Web 的统一资料库，完整覆盖 ${stats.nodeCount.toLocaleString()} 个主树节点、${stats.ascendancyCount} 支升华（${stats.ascendancyNodeCount} 节点）、全量技能宝石与装备暗金词缀。`}
              statsSummary={statsLine}
              ctaLabel="进入天赋树规划器"
              ctaHref="/passive-tree"
              quickLinks={[
                { label: "机制百科", href: "/mechanics", badge: `${stats.articleCount}` },
                {
                  label: "技能宝石",
                  href: "/skills",
                  badge: `${stats.skillCount.toLocaleString()}`,
                },
                { label: "装备暗金", href: "/items", badge: `${stats.itemCount.toLocaleString()}` },
                { label: "职业升华", href: "/classes", badge: `${stats.classCount}` },
              ]}
            />
          </div>

          {/* HOME-004 + HOME-005: 3-Column Illustrated Database Entry Grid */}
          <div data-testid="home-004">
            <DatabaseEntryGrid
              items={[
                {
                  title: "技能数据库",
                  description: "主动技能、辅助宝石、标签检索与技能链精力消耗模拟",
                  href: "/skills",
                  countLabel: `${stats.skillCount.toLocaleString()} 宝石`,
                  badgeTone: "cyan",
                  artworkSrc: "/assets/home/entry-skills-art.svg",
                  artworkAlt: "技能宝石与闪电法术能量插画",
                },
                {
                  title: "装备数据库",
                  description: "武器防具基底、属性门槛、词缀与传奇暗金图鉴",
                  href: "/items",
                  countLabel: `${stats.itemCount.toLocaleString()} 物品`,
                  badgeTone: "gold",
                  artworkSrc: "/assets/home/entry-items-art.svg",
                  artworkAlt: "流放之路 2 古典流金头盔暗金装备插画",
                },
                {
                  title: "百科与职业全书",
                  description: "护盾护甲、异常公式、受击回馈及 12 基础职业升华分支",
                  href: "/mechanics",
                  countLabel: `${stats.articleCount} 词条 · ${stats.classCount} 职业`,
                  badgeTone: "arcane",
                  artworkSrc: "/assets/home/entry-wiki-art.svg",
                  artworkAlt: "古老暗金机制典籍与星象符文插画",
                },
              ]}
            />
          </div>

          {/* HOME-006 + HOME-007 + HOME-008: Featured Build / Ascendancy Banner */}
          <div data-testid="home-006">
            <FeaturedBuildBanner
              badgeLabel="构筑示例 · 官方升华路线"
              title="魔巫 Sorceress · 风暴编织者（Stormweaver）法术构筑导览"
              description="结合官方 PoE2 升华天赋盘与主树基石「狂热誓言 Zealot's Oath (#52) / 异灵之体 CI (#56349)」，可直接跳转到交互画布检验最优连接路线，非虚构交易行推荐。"
              tags={[
                { label: "Sorceress · 魔巫", tone: "arcane", active: true },
                { label: "元素 / 法术", tone: "cyan" },
                { label: "能量护盾 ES", tone: "gold" },
                { label: "官方数据集已核实", tone: "default" },
              ]}
              ctaLabel="打开升华天赋盘"
              ctaHref="/passive-tree?asc=Sorceress1"
              secondaryLabel="查看魔巫职业页"
              secondaryHref="/classes/sorceress"
            />
          </div>

          {/* HOME-009 + HOME-010: Workbench Section Header & 4-Zone Grid */}
          <section aria-label="机制百科与规划工作台" className="space-y-4">
            <div data-testid="home-009">
              <SectionHeader
                title="机制百科精选与工作台直达"
                subtitle={`已核实 ${stats.articleCount} 篇机制词条（草稿严格不公开）· 点击分类标签切换浏览`}
                badgeText={`PoE2 ${gameVersion}`}
                icon={<Compass className="h-4 w-4" />}
                moreHref="/mechanics"
                moreLabel="查看机制目录"
              />
            </div>

            <WorkspaceGrid
              routeSidebarTitle="官方基石与升华直达"
              routeSidebar={
                <div className="flex flex-col gap-2">
                  {HOT_PLANNER_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group flex flex-col gap-1 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-2.5 transition-colors hover:border-[var(--ds-gold-border)] hover:bg-[var(--ds-bg-hover)]"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: item.dotColor }}
                        />
                        <span className="ds-type-small truncate font-medium text-[var(--ds-text-primary)] group-hover:text-[var(--ds-gold-bright)]">
                          {item.title}
                        </span>
                      </div>
                      <span className="ds-type-caption text-[var(--ds-text-muted)]">
                        {item.sub}
                      </span>
                    </Link>
                  ))}
                </div>
              }
              analysisTitle="官方数据核验摘要"
              analysisWidth={analysisWidth}
              onAnalysisWidthChange={setAnalysisWidth}
              analysisPanel={
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-[var(--ds-border-subtle)] pb-2">
                    <span className="ds-type-caption text-[var(--ds-text-muted)]">游戏版本</span>
                    <GameBadge tone="gold" size="sm">
                      PoE2 {gameVersion}
                    </GameBadge>
                  </div>
                  <div className="flex flex-col gap-2 text-xs">
                    <div className="flex justify-between text-[var(--ds-text-secondary)]">
                      <span>主天赋树节点</span>
                      <span className="ds-type-numeric text-[var(--ds-gold-bright)]">
                        {stats.nodeCount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--ds-text-secondary)]">
                      <span>天赋连接边</span>
                      <span className="ds-type-numeric text-[var(--ds-route-a)]">
                        {stats.edgeCount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--ds-text-secondary)]">
                      <span>职业 / 升华</span>
                      <span className="ds-type-numeric text-[var(--ds-route-b)]">
                        {stats.classCount} / {stats.ascendancyCount}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--ds-text-secondary)]">
                      <span>技能 / 装备</span>
                      <span className="ds-type-numeric text-[var(--ds-route-c)]">
                        {stats.skillCount.toLocaleString()} / {stats.itemCount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--ds-text-secondary)]">
                      <span>公开机制词条</span>
                      <span className="ds-type-numeric text-[var(--ds-success)]">
                        {stats.articleCount}
                      </span>
                    </div>
                  </div>
                  <p className="ds-type-caption border-t border-[var(--ds-border-subtle)] pt-2 text-[var(--ds-text-muted)]">
                    数据经 Zod Schema 与构建门禁校验，非虚构市价或占位数值。
                  </p>
                </div>
              }
              favoritesTitle="图鉴与工具收藏夹"
              favoritesPanel={
                <div className="flex flex-col gap-2">
                  {WORKBENCH_BOOKMARKS.map((bm) => (
                    <Link
                      key={bm.href}
                      href={bm.href}
                      className="group rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-2.5 transition-colors hover:border-[var(--ds-gold-border)] hover:bg-[var(--ds-bg-hover)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <Star className="h-3.5 w-3.5 shrink-0 text-[var(--ds-gold-primary)]" />
                          <span className="ds-type-small truncate font-medium text-[var(--ds-text-primary)] group-hover:text-[var(--ds-gold-bright)]">
                            {bm.name}
                          </span>
                        </span>
                        <Tag>{bm.tag}</Tag>
                      </div>
                    </Link>
                  ))}
                  <p className="ds-type-caption pt-1 text-[var(--ds-text-muted)]">
                    Sprint 05 将在此挂载本地 BD、装备与天赋方案收藏存储。
                  </p>
                </div>
              }
              toolbarEnd={
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[var(--ds-gold-primary)]" />
                  <span className="ds-type-caption text-[var(--ds-text-muted)]">
                    全门类真实词条可按分类实时筛选；1024px 与移动端自动收起右侧栏至 Drawer
                  </span>
                </div>
              }
            >
              <OrnatePanel
                title="核心机制与防御指南"
                subtitle="基于已发布 Wiki 文档，支持双语检索与天赋树深链"
                padding="md"
                headerActions={
                  <Link href="/search">
                    <OrnateButton variant="ghost" size="xs">
                      全站检索
                    </OrnateButton>
                  </Link>
                }
              >
                <div className="space-y-4">
                  <GameTabs
                    items={tabItems}
                    value={activeCategory}
                    onValueChange={(val) => setActiveCategory(val as "all" | WikiCategory)}
                    tone="cyan"
                    ariaLabel="机制词条分类标签"
                  />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {filteredArticles.map((article) => (
                      <Link
                        key={article.id}
                        href={`/wiki/${article.id}`}
                        data-testid={`home-article-card-${article.id}`}
                        className="group flex flex-col justify-between gap-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3.5 transition-colors hover:border-[var(--ds-gold-primary)] hover:bg-[var(--ds-bg-elevated)]"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="ds-type-card truncate text-[var(--ds-text-primary)] group-hover:text-[var(--ds-gold-bright)]">
                                {article.title}
                              </h3>
                              {article.englishTitle ? (
                                <p className="ds-type-caption truncate text-[var(--ds-text-muted)]">
                                  {article.englishTitle}
                                </p>
                              ) : null}
                            </div>
                            <GameBadge tone="gold" size="sm">
                              {WIKI_CATEGORY_LABELS[article.category]}
                            </GameBadge>
                          </div>
                          <p className="ds-type-caption line-clamp-2 text-[var(--ds-text-secondary)]">
                            {article.summary}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ds-border-subtle)] pt-2">
                          <div className="flex flex-wrap gap-1">
                            {article.tags.slice(0, 3).map((t) => (
                              <Tag key={t}>{t}</Tag>
                            ))}
                          </div>
                          <span className="ds-type-caption text-[var(--ds-gold-muted)]">
                            {article.gameVersion}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>

                  {/* Planner Workspace Transition Notice (Sprint 05 mounts inline Canvas 2D) */}
                  <div className="flex flex-col gap-3 rounded-[var(--ds-radius-sm)] border border-dashed border-[var(--ds-gold-border)]/70 bg-[var(--ds-bg-input)] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-card)] text-[var(--ds-gold-primary)]">
                        <Sparkles className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="ds-type-small font-semibold text-[var(--ds-gold-bright)]">
                          交互式天赋树与多方案路线规划
                        </div>
                        <p className="ds-type-caption text-[var(--ds-text-muted)]">
                          支持 {stats.nodeCount.toLocaleString()} 官方节点搜索、Steiner/Dijkstra
                          路径对比与 PNG 导出（Sprint 05 接入内嵌画布）。
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Link href="/classes">
                        <OrnateButton
                          variant="secondary"
                          size="sm"
                          leftIcon={<Shield className="h-3.5 w-3.5" />}
                        >
                          职业图鉴
                        </OrnateButton>
                      </Link>
                      <Link href="/passive-tree">
                        <OrnateButton
                          variant="primary"
                          size="sm"
                          leftIcon={<Flame className="h-3.5 w-3.5" />}
                        >
                          启动规划器
                        </OrnateButton>
                      </Link>
                    </div>
                  </div>
                </div>
              </OrnatePanel>
            </WorkspaceGrid>
          </section>

          {/* Compact Semantic Icon Legend Row keeping BookOpen imported cleanly */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] px-3.5 py-2.5 text-xs text-[var(--ds-text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-[var(--ds-gold-primary)]" />
              全部入口均直连真实 Next.js App Router 路由与 Zod
              验证数据集，手机与桌面浏览器零功能删减。
            </span>
            <Link
              href="/passive-tree/benchmark"
              className="text-[var(--ds-gold-primary)] hover:underline"
            >
              Canvas 2D 性能基准
            </Link>
          </div>
        </div>
      </DesktopAppShell>
    </div>
  );
}
