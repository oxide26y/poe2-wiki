import { Search } from "lucide-react";
import type { SearchDocumentKind } from "@/domain/search";
import { GlobalSearch } from "@/features/search/global-search";

export const metadata = {
  title: "全局搜索",
  description:
    "基于 MiniSearch 与双语分词同义词的 PoE2 1.0.0 统一检索，覆盖已审核机制百科与 4,481 个官方天赋节点。",
};

interface SearchPageProps {
  searchParams?: Promise<{ q?: string; type?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const initialQuery = typeof resolved.q === "string" ? resolved.q : "";
  const initialKind: "all" | SearchDocumentKind =
    resolved.type === "wiki" ||
    resolved.type === "passive_node" ||
    resolved.type === "ascendancy_node" ||
    resolved.type === "skill_gem" ||
    resolved.type === "item"
      ? resolved.type
      : "all";

  return (
    <div className="space-y-6">
      <header className="space-y-2 rounded-xl border border-white/10 bg-[#17171c] p-4 sm:p-5">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#684d2f]/70 bg-[#2b2417]/75 px-3 py-1 text-xs font-medium text-[#e6d2aa]">
          <Search className="h-3.5 w-3.5 text-[#d3bc8e]" aria-hidden />
          <span>MiniSearch 构建期索引 · 中英双语分词与同义词扩展</span>
        </div>
        <h1 className="text-2xl font-bold text-zinc-50">全局搜索</h1>
        <p className="text-sm text-zinc-300 leading-relaxed">
          仅索引已审核发布（<code className="text-[#d3bc8e]">published</code>）的机制词条与 PoE2{" "}
          <code className="text-[#d3bc8e]">1.0.0</code>{" "}
          官方天赋节点、技能宝石及装备暗金图鉴，草稿不会进入公开检索。
        </p>
      </header>

      <GlobalSearch
        key={`${initialQuery}|${initialKind}`}
        initialQuery={initialQuery}
        initialKind={initialKind}
      />
    </div>
  );
}
