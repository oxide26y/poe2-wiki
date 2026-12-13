import Link from "next/link";
import { BookOpen, GitFork, Search } from "lucide-react";

const ENTRY_CARDS = [
  {
    href: "/search",
    title: "全局搜索",
    description: "占位入口：MiniSearch 与中文分词策略将在 v0.3.0 验证并接入。",
    icon: Search,
    badge: "P0 · 待实现",
  },
  {
    href: "/mechanics",
    title: "游戏机制百科",
    description: "占位入口：已核实机制 Markdown 文章系统将在 v0.2.0 接入。",
    icon: BookOpen,
    badge: "P0 · 待实现",
  },
  {
    href: "/passive-tree",
    title: "天赋树规划器",
    description: "已接入 D03 纯 TypeScript + Zod 图数据规范与合成示例校验。",
    icon: GitFork,
    badge: "S0 · 示例验证",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
        <p className="font-semibold text-amber-300">v0.1.0 Web 基础工程（占位骨架）</p>
        <p className="mt-1 text-zinc-200 leading-relaxed">
          当前仅完成工程初始化、移动优先深色主题布局与 D03 图数据规范校验；尚未接入真实《流放之路
          2》游戏数据或已审核 Wiki 文章。
        </p>
      </section>

      <section className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
          POE2 Wiki 知识库与规划器
        </h1>
        <p className="text-sm text-zinc-300 sm:text-base">
          Web First + Mobile First 基线（Next.js App Router + React + TypeScript + Tailwind CSS）。
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ENTRY_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 transition-colors hover:border-amber-500/50 hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-800 text-amber-400">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="rounded-full border border-zinc-700 bg-zinc-950 px-2.5 py-0.5 text-xs text-zinc-300">
                    {card.badge}
                  </span>
                </div>
                <h2 className="mt-4 text-base font-semibold text-zinc-100 group-hover:text-amber-300">
                  {card.title}
                </h2>
                <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{card.description}</p>
              </div>
              <span className="mt-4 text-xs font-medium text-amber-400">查看路由 →</span>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
