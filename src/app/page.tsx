import Link from "next/link";
import { BookOpen, Compass, Flame, GitFork, Search, Shield, Sparkles, Swords } from "lucide-react";
import { OrnateNoticeBox, SectionHeading } from "@/components/ui/ornament-primitives";
import { HomeArticleTabs } from "@/features/home/home-article-tabs";
import {
  getOfficialClassCatalog,
  getOfficialItemCatalog,
  getOfficialPassiveTreeGraph,
  getOfficialSkillCatalog,
  getPublishedWikiArticles,
} from "@/services/wiki-repository";

export default async function HomePage() {
  const [publishedArticles, officialGraph, classCatalog, skillCatalog, itemCatalog] =
    await Promise.all([
      getPublishedWikiArticles(),
      getOfficialPassiveTreeGraph(),
      getOfficialClassCatalog(),
      getOfficialSkillCatalog(),
      getOfficialItemCatalog(),
    ]);

  const totalAscendancies = classCatalog.classes.reduce((acc, c) => acc + c.ascendancies.length, 0);
  const totalAscNodes = classCatalog.classes.reduce(
    (acc, cls) => acc + cls.ascendancies.reduce((s, a) => s + a.nodeCount, 0),
    0
  );

  const quickNavItems = [
    { href: "/passive-tree", label: "天赋树规划器", icon: GitFork },
    { href: "/classes", label: "职业与升华", icon: Shield },
    { href: "/skills", label: "技能宝石图鉴", icon: Sparkles },
    { href: "/wiki/energy-shield", label: "能量护盾 ES", icon: Sparkles },
    { href: "/wiki/armour-and-evasion", label: "护甲闪避格挡", icon: Shield },
    { href: "/wiki/ignite-bleed-poison", label: "点燃流血中毒", icon: Flame },
    { href: "/items", label: "装备与暗金", icon: Swords },
    { href: "/search", label: "双语全局检索", icon: Search },
  ] as const;

  const topicCards = [
    {
      title: "防御与生存矩阵",
      href: "/mechanics",
      icon: Shield,
      sublinks: [
        { label: "能量护盾 Energy Shield", href: "/wiki/energy-shield" },
        { label: "护甲、闪避与格挡防御", href: "/wiki/armour-and-evasion" },
        { label: "受击回馈与偷取机制", href: "/wiki/recoup-and-leech" },
      ],
    },
    {
      title: "异常与暴击输出",
      href: "/mechanics",
      icon: Flame,
      sublinks: [
        { label: "点燃、流血与中毒", href: "/wiki/ignite-bleed-poison" },
        { label: "冻结（Freeze）与感电（Shock）", href: "/wiki/freeze" },
        { label: "暴击与命中率公式", href: "/wiki/critical-and-accuracy" },
      ],
    },
    {
      title: "职业与升华图鉴",
      href: "/classes",
      icon: Sparkles,
      sublinks: [
        { label: "战士 Warrior（泰坦 / 战争使者）", href: "/classes/warrior" },
        { label: "女巫 Witch（狱术师 / 血法师）", href: "/classes/witch" },
        { label: "魔巫 Sorceress（时空 / 风暴）", href: "/classes/sorceress" },
      ],
    },
    {
      title: "天赋树构筑工坊",
      href: "/passive-tree",
      icon: GitFork,
      sublinks: [
        {
          label: `PoE2 ${officialGraph.metadata.gameVersion} 官方主树 (${officialGraph.nodes.length} 节点)`,
          href: "/passive-tree?dataset=official",
        },
        { label: "天赋树机制与职业起点导读", href: "/wiki/passive-skill-tree" },
        { label: "渲染性能压测与方案对比", href: "/passive-tree/benchmark" },
      ],
    },
  ] as const;

  const hotLinks = [
    {
      title: "狂热誓言 Zealot's Oath",
      sub: "主树基石 #52 · 过量生命再生转护盾",
      href: "/passive-tree?node=52",
    },
    {
      title: "异灵之体 Chaos Inoculation",
      sub: "主树基石 #56349 · 免疫混沌与流血",
      href: "/passive-tree?node=56349",
    },
    {
      title: "泰坦升华天赋盘（Titan）",
      sub: "战士升华 Warrior1 · 碎颅重击体系",
      href: "/passive-tree?asc=Warrior1",
    },
    {
      title: "时空术士升华盘（Chronomancer）",
      sub: "魔巫升华 Sorceress2 · 冷却与时停",
      href: "/passive-tree?asc=Sorceress2",
    },
  ] as const;

  const articlePreviews = publishedArticles.map((article) => ({
    id: article.frontmatter.id,
    title: article.frontmatter.title,
    englishTitle: article.frontmatter.englishTitle,
    summary: article.frontmatter.summary,
    category: article.frontmatter.category,
    gameVersion: article.frontmatter.gameVersion,
    tags: article.frontmatter.tags,
  }));

  return (
    <div className="space-y-6">
      {/* Hero Banner with subtle warm codex ambient glow */}
      <section className="relative overflow-hidden rounded-2xl border border-[#684d2f]/60 bg-gradient-to-br from-[#1c1a21] via-[#17171c] to-[#121216] p-4 sm:p-6 shadow-lg">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#d3bc8e]/10 blur-3xl"
        />

        <div className="relative space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d3bc8e]/40 bg-[#2b2417]/80 px-3 py-1 font-medium text-[#e6d2aa]">
              <span aria-hidden className="text-[9px] text-[#d3bc8e]">
                ◆
              </span>
              PoE2 {officialGraph.metadata.gameVersion} 官方导出已核实
            </span>
            <span className="rounded-full border border-white/10 bg-[#1e1e24]/80 px-3 py-1 text-zinc-300 tabular-nums">
              {officialGraph.nodes.length} 主树节点 · {classCatalog.classes.length} 职业 ·{" "}
              {totalAscendancies} 升华 ({totalAscNodes} 节点) · {skillCatalog.gems.length} 技能宝石
              · {itemCatalog.items.length} 装备与暗金
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
              POE2 Wiki 知识库与规划器
            </h1>
            <p className="text-sm text-zinc-300 leading-relaxed sm:text-base max-w-3xl">
              面向手机与桌面浏览器的《流放之路 2》（PoE2 {officialGraph.metadata.gameVersion}
              ）中文机制百科、双语全局检索与交互式天赋树规划门户。
            </p>
          </div>

          {/* Global quick search bar (existing selectors preserved) */}
          <form
            action="/search"
            method="get"
            className="flex flex-col gap-2 sm:flex-row sm:items-center pt-1"
          >
            <div className="relative flex-1 min-w-0">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#d3bc8e]/80"
                aria-hidden
              />
              <input
                type="search"
                name="q"
                data-testid="home-search-input"
                placeholder="快速检索：能量护盾、ES、冻结、狂热誓言、Zealot's Oath..."
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#111112]/90 py-2.5 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#d3bc8e]"
              />
            </div>
            <button
              type="submit"
              data-testid="home-search-submit"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg bg-[#d3bc8e] px-5 py-2.5 text-sm font-semibold text-[#111112] hover:bg-[#e6d2aa] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d3bc8e]"
            >
              搜索百科与天赋
            </button>
          </form>
        </div>
      </section>

      {/* 8-Slot Quick Navigation Capsules */}
      <section data-testid="home-quick-nav" className="space-y-3">
        <SectionHeading title="快捷导航" icon={Compass} />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {quickNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="group flex min-h-[46px] min-w-0 items-center gap-2.5 rounded-full border border-[#684d2f]/65 bg-[#1e1e24] px-3 py-2 text-xs sm:text-sm font-medium text-zinc-100 transition-all hover:border-[#d3bc8e] hover:bg-[#242630] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d3bc8e]"
              >
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#684d2f]/70 bg-[#2b2417] text-[#d3bc8e] group-hover:text-[#e6d2aa]">
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                </span>
                <span aria-hidden className="text-[9px] text-[#d3bc8e]/80 shrink-0">
                  ◆
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Dual-column portal on desktop -> stacked single column on mobile */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        {/* Main Column: Topic Grid + Tabbed Articles */}
        <div className="min-w-0 space-y-6">
          {/* 2x2 Dark High-Contrast Topic Cards */}
          <section data-testid="home-topic-grid" className="space-y-3">
            <SectionHeading
              title="专题探索"
              icon={BookOpen}
              moreHref="/mechanics"
              moreLabel="进入目录"
            />
            <div className="grid gap-3.5 sm:grid-cols-2">
              {topicCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="relative overflow-hidden rounded-xl border border-white/10 bg-[#1e1e24] p-4 sm:p-5 space-y-3 transition-colors hover:border-[#684d2f]"
                  >
                    <Icon
                      aria-hidden
                      className="pointer-events-none absolute -right-3 -bottom-3 h-20 w-20 text-[#d3bc8e]/[0.05]"
                    />
                    <div className="relative flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                      <Link
                        href={card.href}
                        className="inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-[#e6d2aa] hover:underline underline-offset-4"
                      >
                        <span>{card.title}</span>
                        <span aria-hidden className="text-xs text-[#d3bc8e]">
                          »
                        </span>
                      </Link>
                      <Icon className="h-4 w-4 shrink-0 text-[#d3bc8e]/80" aria-hidden />
                    </div>
                    <ul className="relative space-y-1.5 text-xs">
                      {card.sublinks.map((sub) => (
                        <li key={sub.label}>
                          <Link
                            href={sub.href}
                            className="flex min-h-[30px] items-center gap-2 rounded px-1.5 py-1 text-zinc-200 transition-colors hover:bg-white/5 hover:text-[#e6d2aa]"
                          >
                            <span aria-hidden className="text-[9px] text-[#d3bc8e] shrink-0">
                              ◆
                            </span>
                            <span className="min-w-0 break-words leading-snug">{sub.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Categorized Published Articles */}
          <section className="space-y-3">
            <SectionHeading
              title="核心机制精选"
              subtitle={`共 ${publishedArticles.length} 篇已核实机制词条`}
              icon={Sparkles}
              moreHref="/mechanics"
              moreLabel="更多内容"
            />
            <HomeArticleTabs articles={articlePreviews} />
          </section>
        </div>

        {/* Right Utility Sidebar */}
        <aside className="min-w-0 space-y-5">
          <OrnateNoticeBox title="版本公告栏" data-testid="home-notice-board">
            <p>
              当前知识库已全量对齐{" "}
              <strong className="text-[#e6d2aa]">PoE2 {officialGraph.metadata.gameVersion}</strong>{" "}
              官方导出数据（含轨道弧线连接与中文化词缀总览）。
            </p>
            <ul className="space-y-1 text-zinc-300">
              <li>
                <span className="text-[#d3bc8e] mr-1">◆</span>
                主天赋树：{officialGraph.nodes.length} 节点 / {officialGraph.edges.length} 连线
              </li>
              <li>
                <span className="text-[#d3bc8e] mr-1">◆</span>
                职业图鉴：{classCatalog.classes.length} 职业 / {totalAscendancies} 升华分支
              </li>
              <li>
                <span className="text-[#d3bc8e] mr-1">◆</span>
                技能图鉴：{skillCatalog.gems.length} 颗主动与辅助宝石
              </li>
              <li>
                <span className="text-[#d3bc8e] mr-1">◆</span>
                装备图鉴：{itemCatalog.items.length} 件底材与暗金装备
              </li>
              <li>
                <span className="text-[#d3bc8e] mr-1">◆</span>
                发布门禁：全词条通过 <code className="text-[#d3bc8e]">Zod</code>{" "}
                校验，草稿严格不公开
              </li>
            </ul>
            <p className="border-t border-white/10 pt-2 text-[11px] text-zinc-400">
              声明：非商业社区百科参考，原始数据与设定版权归 Grinding Gear Games 所有。
            </p>
          </OrnateNoticeBox>

          <section
            data-testid="home-hot-links"
            className="rounded-xl border border-white/10 bg-[#17171c] p-4 space-y-3"
          >
            <SectionHeading title="热门直达" icon={Flame} />
            <div className="space-y-2">
              {hotLinks.map((hot) => (
                <Link
                  key={hot.href}
                  href={hot.href}
                  className="block rounded-lg border border-white/10 bg-[#1e1e24] p-3 transition-colors hover:border-[#d3bc8e]/60 hover:bg-[#242630] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d3bc8e]"
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-100">
                    <span aria-hidden className="text-[9px] text-[#d3bc8e]">
                      ◆
                    </span>
                    <span className="truncate">{hot.title}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-400 leading-snug">{hot.sub}</p>
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
