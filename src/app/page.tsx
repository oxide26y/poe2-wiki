import Link from "next/link";
import { BookOpen, CheckCircle2, GitFork, Search, Shield } from "lucide-react";
import { WIKI_CATEGORY_LABELS } from "@/domain/wiki";
import {
  getOfficialClassCatalog,
  getOfficialPassiveTreeGraph,
  getPublishedWikiArticles,
} from "@/services/wiki-repository";

export default async function HomePage() {
  const [publishedArticles, officialGraph, classCatalog] = await Promise.all([
    getPublishedWikiArticles(),
    getOfficialPassiveTreeGraph(),
    getOfficialClassCatalog(),
  ]);
  const totalAscendancies = classCatalog.classes.reduce((acc, c) => acc + c.ascendancies.length, 0);

  const entryCards = [
    {
      href: "/search",
      title: "全局搜索",
      description: `MiniSearch 构建期索引：同步检索 ${publishedArticles.length} 篇已审核百科与 ${officialGraph.nodes.length} 个官方天赋节点，支持中文分词与 ES 等双语同义词。`,
      icon: Search,
      badge: "v0.3.0 · 已上线",
    },
    {
      href: "/mechanics",
      title: "游戏机制百科",
      description: `已发布 ${publishedArticles.length} 篇 PoE2 ${officialGraph.metadata.gameVersion} 核实词条（防御体系、异常状态、核心机制与天赋树），支持手机抽屉分类筛选。`,
      icon: BookOpen,
      badge: "v1.0.0 · 已上线",
    },
    {
      href: "/classes",
      title: "职业与升华图鉴",
      description: `收录 ${classCatalog.classes.length} 个官方职业基础属性与 ${totalAscendancies} 门升华分支详情，支持一键切入对应升华天赋盘。`,
      icon: Shield,
      badge: "v1.3.0 · 官方图鉴",
    },
    {
      href: "/passive-tree",
      title: "天赋树规划器",
      description: `接入 PoE2 ${officialGraph.metadata.gameVersion} 官方主树（${officialGraph.nodes.length} 节点）与 26 门升华，支持集群高亮、本地方案库与分享。`,
      icon: GitFork,
      badge: "v1.2.0 · 规划器",
    },
  ];

  return (
    <div className="space-y-6">
      <section className="min-w-0 break-words rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 sm:p-5 text-sm text-emerald-100">
        <div className="flex flex-wrap items-center gap-2 font-semibold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
          <span>PoE2 {officialGraph.metadata.gameVersion} 官方天赋树与核心机制百科已上线</span>
        </div>
        <p className="mt-1.5 text-zinc-200 leading-relaxed">
          所有百科词条与天赋节点数据均严格核对自 Grinding Gear Games
          官方导出数据（非商业社区参考），并通过 <code className="text-amber-300">Zod</code>{" "}
          校验与发布门禁。
        </p>
      </section>

      <section className="space-y-3">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
          POE2 Wiki 知识库与规划器
        </h1>
        <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
          面向手机与桌面浏览器的《流放之路 2》（PoE2 {officialGraph.metadata.gameVersion}
          ）中文机制百科、双语全局搜索与交互式天赋树规划工具。
        </p>

        {/* Home quick global search bar */}
        <form
          action="/search"
          method="get"
          className="flex flex-col gap-2.5 sm:flex-row sm:items-center pt-1"
        >
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400"
              aria-hidden
            />
            <input
              type="search"
              name="q"
              data-testid="home-search-input"
              placeholder="快速检索：能量护盾、ES、冻结、狂热誓言、Zealot's Oath..."
              className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2.5 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
          <button
            type="submit"
            data-testid="home-search-submit"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            搜索百科与天赋
          </button>
        </form>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {entryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group flex min-w-0 flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5 transition-colors hover:border-amber-500/50 hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 break-words"
            >
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-amber-400">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="shrink-0 whitespace-nowrap rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] sm:text-xs text-emerald-300">
                    {card.badge}
                  </span>
                </div>
                <h2 className="mt-3.5 text-base font-semibold text-zinc-100 group-hover:text-amber-300">
                  {card.title}
                </h2>
                <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{card.description}</p>
              </div>
              <span className="mt-4 text-xs font-medium text-amber-400">进入页面 →</span>
            </Link>
          );
        })}
      </section>

      {/* Featured published wiki articles */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-zinc-100">已发布核心机制词条</h2>
          <Link
            href="/mechanics"
            className="inline-flex min-h-[36px] shrink-0 items-center text-xs text-amber-400 hover:underline underline-offset-4"
          >
            查看全部 {publishedArticles.length} 篇 →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {publishedArticles.map((article) => (
            <Link
              key={article.frontmatter.id}
              href={`/wiki/${article.frontmatter.id}`}
              className="min-w-0 break-words rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5 hover:border-amber-500/50 transition-colors space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-amber-300 font-medium">
                  {WIKI_CATEGORY_LABELS[article.frontmatter.category]}
                </span>
                <span className="shrink-0 text-zinc-400">v{article.frontmatter.gameVersion}</span>
              </div>
              <p className="text-sm font-semibold leading-snug text-zinc-100">
                {article.frontmatter.title}
              </p>
              <p className="text-xs leading-relaxed text-zinc-400 line-clamp-2">
                {article.frontmatter.summary}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
