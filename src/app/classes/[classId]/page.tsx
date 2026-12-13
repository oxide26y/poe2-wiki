import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ExternalLink, GitFork, Shield, Sparkles } from "lucide-react";
import { getOfficialClassCatalog } from "@/services/wiki-repository";

interface ClassDetailPageProps {
  params: Promise<{ classId: string }>;
}

export async function generateStaticParams(): Promise<Array<{ classId: string }>> {
  const catalog = await getOfficialClassCatalog();
  return catalog.classes.map((cls) => ({ classId: cls.classId }));
}

export async function generateMetadata({ params }: ClassDetailPageProps): Promise<Metadata> {
  const { classId } = await params;
  const catalog = await getOfficialClassCatalog();
  const profile = catalog.classes.find((c) => c.classId === classId);
  if (!profile) {
    return { title: "职业不存在" };
  }
  return {
    title: `${profile.zhName} (${profile.name})`,
    description: `PoE2 ${catalog.gameVersion} ${profile.zhName}（${profile.name}）基础属性 STR ${profile.baseStr} / DEX ${profile.baseDex} / INT ${profile.baseInt} 与 ${profile.ascendancies.length} 门升华分支详情。`,
  };
}

export default async function ClassDetailPage({ params }: ClassDetailPageProps) {
  const { classId } = await params;
  const catalog = await getOfficialClassCatalog();
  const profile = catalog.classes.find((c) => c.classId === classId);

  if (!profile) {
    notFound();
  }

  return (
    <article className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <Link
          href="/classes"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-amber-400 hover:underline underline-offset-4"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span>返回职业与升华图鉴</span>
        </Link>
        <Link
          href={`/passive-tree?start=${encodeURIComponent(profile.startNodeId)}`}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 font-semibold text-zinc-950 hover:bg-amber-400"
        >
          <GitFork className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span>从 {profile.name} 起点开始规划</span>
        </Link>
      </div>

      <header className="space-y-4 border-b border-zinc-800 pb-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-0.5 font-medium text-amber-300">
            <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden />
            主属性：{profile.primaryAttributes.join(" / ")}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-0.5 text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
            PoE2 {catalog.gameVersion} · 起点节点 #{profile.startNodeId}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-zinc-50 sm:text-3xl break-words">
          {profile.zhName} ({profile.name})
        </h1>

        <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-md text-center text-sm">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 px-2 py-3 sm:p-3">
            <span className="block whitespace-nowrap text-[11px] sm:text-xs text-zinc-400">
              基础力量 STR
            </span>
            <span className="mt-1 block text-lg font-bold tabular-nums text-red-300">
              {profile.baseStr}
            </span>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 px-2 py-3 sm:p-3">
            <span className="block whitespace-nowrap text-[11px] sm:text-xs text-zinc-400">
              基础敏捷 DEX
            </span>
            <span className="mt-1 block text-lg font-bold tabular-nums text-emerald-300">
              {profile.baseDex}
            </span>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 px-2 py-3 sm:p-3">
            <span className="block whitespace-nowrap text-[11px] sm:text-xs text-zinc-400">
              基础智慧 INT
            </span>
            <span className="mt-1 block text-lg font-bold tabular-nums text-sky-300">
              {profile.baseInt}
            </span>
          </div>
        </div>
      </header>

      {/* Ascendancies */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-100">
          <Sparkles className="h-4 w-4 shrink-0 text-amber-400" aria-hidden />
          <span>升华分支详情（{profile.ascendancies.length}）</span>
        </h2>

        {profile.ascendancies.length === 0 ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5 text-sm leading-relaxed text-zinc-400 break-words">
            Grinding Gear Games PoE2 {catalog.gameVersion} 官方导出数据暂未包含 {profile.zhName}（
            {profile.name}）的可用升华节点树。
          </div>
        ) : (
          <div className="space-y-4">
            {profile.ascendancies.map((asc) => (
              <section
                key={asc.ascendancyId}
                data-testid={`ascendancy-card-${asc.ascendancyId}`}
                className="min-w-0 break-words rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <h3 className="text-base font-bold leading-snug text-amber-300 break-words">
                      {asc.zhName} ({asc.name})
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-400 break-words">
                      ID: {asc.ascendancyId} · {asc.nodeCount} 个升华节点（含 {asc.notableCount}{" "}
                      个核心大点）
                    </p>
                  </div>
                  <Link
                    href={`/passive-tree?asc=${encodeURIComponent(asc.ascendancyId)}`}
                    data-testid={`open-asc-planner-${asc.ascendancyId}`}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
                  >
                    <GitFork className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    <span>打开 {asc.name} 升华盘</span>
                  </Link>
                </div>

                {asc.flavourText ? (
                  <blockquote className="border-l-2 border-amber-500/50 pl-3 text-xs leading-relaxed italic text-zinc-300 break-words">
                    {asc.flavourText}
                  </blockquote>
                ) : null}

                {asc.notablePreview.length > 0 ? (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {asc.notablePreview.map((notable) => (
                      <Link
                        key={notable.id}
                        href={`/passive-tree?asc=${encodeURIComponent(asc.ascendancyId)}&node=${encodeURIComponent(notable.id)}`}
                        className="flex min-h-[40px] min-w-0 flex-col justify-between rounded-lg border border-zinc-800 bg-zinc-950 p-3.5 hover:border-amber-500/50 transition-colors space-y-1.5 break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                      >
                        <div className="flex items-start justify-between gap-2 text-xs">
                          <span className="min-w-0 font-semibold leading-snug text-zinc-100 break-words">
                            {notable.name}
                          </span>
                          <span className="shrink-0 tabular-nums text-amber-300">
                            #{notable.id}
                          </span>
                        </div>
                        {notable.description ? (
                          <p className="text-xs leading-relaxed text-zinc-400 break-words">
                            {notable.description}
                          </p>
                        ) : null}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </section>
            ))}
          </div>
        )}
      </section>

      <section className="min-w-0 break-words rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5 space-y-2 text-xs leading-relaxed text-zinc-300">
        <h2 className="text-sm font-semibold text-zinc-100">数据来源</h2>
        {catalog.sources.map((src, idx) => (
          <div
            key={`${src.name}-${idx}`}
            className="flex flex-wrap items-center justify-between gap-2"
          >
            <span className="min-w-0 break-words">
              {src.name}（{src.accessedAt ?? catalog.updatedAt}）
            </span>
            {src.url ? (
              <a
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1 text-amber-400 hover:underline"
              >
                <span>查看上游仓库</span>
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden />
              </a>
            ) : null}
          </div>
        ))}
      </section>
    </article>
  );
}
