import { ExternalLink, Sparkles } from "lucide-react";
import type { SkillGemCategory } from "@/domain/skills";
import { SkillsDirectory } from "@/features/skills/skills-directory";
import { getOfficialSkillCatalog } from "@/services/wiki-repository";

export const metadata = {
  title: "技能与辅助宝石图鉴",
  description:
    "PoE2 1.0.0 全量主动技能与辅助宝石图鉴（1,248 颗），支持力量/敏捷/智慧筛选、技能类型标签与全文检索。",
};

interface SkillsSearchParams {
  q?: string;
  gem?: string;
  cat?: string;
}

interface SkillsPageProps {
  searchParams?: Promise<SkillsSearchParams>;
}

export default async function SkillsPage({ searchParams }: SkillsPageProps) {
  const [catalog, resolvedParams] = await Promise.all([
    getOfficialSkillCatalog(),
    searchParams ?? Promise.resolve<SkillsSearchParams>({}),
  ]);

  const initialQuery = typeof resolvedParams.q === "string" ? resolvedParams.q : "";
  const initialGemId = typeof resolvedParams.gem === "string" ? resolvedParams.gem : "";
  const initialCategory: "all" | SkillGemCategory =
    resolvedParams.cat === "active" || resolvedParams.cat === "support"
      ? resolvedParams.cat
      : "all";

  const activeCount = catalog.gems.filter((g) => g.category === "active").length;
  const supportCount = catalog.gems.length - activeCount;

  return (
    <div className="space-y-6">
      <header className="space-y-2 rounded-xl border border-white/10 bg-[#17171c] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#684d2f]/70 bg-[#2b2417]/75 px-3 py-1 text-xs font-medium text-[#e6d2aa]">
            <Sparkles className="h-3.5 w-3.5 text-[#d3bc8e]" aria-hidden />
            已核实社区结构化数据（PoE2 {catalog.gameVersion}）
          </span>
          <span className="rounded-full border border-white/10 bg-[#1e1e24] px-3 py-1 text-xs text-zinc-300 tabular-nums">
            共 {catalog.gems.length} 颗 · 主动 {activeCount} / 辅助 {supportCount}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-zinc-50">技能与辅助宝石图鉴</h1>
        <p className="text-sm text-zinc-300 leading-relaxed">
          收录 PoE2 {catalog.gameVersion} 全量主动技能与辅助宝石等阶（Tier）、属性需求与标签限制，经{" "}
          <code className="text-[#d3bc8e]">Zod</code> 校验后用于非商业社区参考。
        </p>
      </header>

      <SkillsDirectory
        catalog={catalog}
        initialQuery={initialQuery}
        initialGemId={initialGemId}
        initialCategory={initialCategory}
      />

      <section className="rounded-xl border border-white/10 bg-[#17171c] p-4 sm:p-5 space-y-2 text-xs text-zinc-300">
        <h2 className="text-sm font-semibold text-[#e6d2aa]">数据来源与非商业声明</h2>
        {catalog.sources.map((src, idx) => (
          <div
            key={`${src.name}-${idx}`}
            className="flex flex-wrap items-center justify-between gap-2"
          >
            <span className="min-w-0 break-words">
              {src.name}（{src.accessedAt ?? catalog.updatedAt}）· {src.license}
            </span>
            {src.url ? (
              <a
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#d3bc8e] hover:text-[#e6d2aa] hover:underline"
              >
                <span>查看上游仓库</span>
                <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            ) : null}
          </div>
        ))}
      </section>
    </div>
  );
}
