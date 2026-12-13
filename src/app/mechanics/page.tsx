import { BookOpen, CheckCircle2 } from "lucide-react";
import { MechanicsDirectory } from "@/features/wiki/mechanics-directory";
import { getPublishedWikiArticles } from "@/services/wiki-repository";

export const metadata = {
  title: "游戏机制百科",
  description:
    "基于 PoE2 1.0.0 官方天赋树与已核实来源的机制百科，支持防御体系、异常状态与天赋树拓扑检索。",
};

export default async function MechanicsPage() {
  const articles = await getPublishedWikiArticles();

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
            已发布内容均通过 Frontmatter 校验与来源核实
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs text-zinc-300">
            <BookOpen className="h-3.5 w-3.5 text-amber-400" aria-hidden />共 {articles.length}{" "}
            篇公开词条
          </span>
        </div>

        <h1 className="text-2xl font-bold text-zinc-50">游戏机制百科</h1>
        <p className="text-sm text-zinc-300 leading-relaxed">
          所有公开词条均严格核对自 <code className="text-amber-300">PoE2 1.0.0</code>{" "}
          官方天赋树导出数据，未审核草稿（<code className="text-amber-300">draft</code>
          ）不会进入公开目录或搜索索引。
        </p>
      </header>

      <MechanicsDirectory articles={articles} />
    </div>
  );
}
