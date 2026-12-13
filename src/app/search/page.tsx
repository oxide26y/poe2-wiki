import Link from "next/link";
import { Search } from "lucide-react";

export const metadata = {
  title: "全局搜索",
};

export default function SearchPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs text-zinc-300">
          <Search className="h-3.5 w-3.5 text-amber-400" aria-hidden />
          <span>v0.3.0 计划功能 · 占位页面</span>
        </div>
        <h1 className="text-2xl font-bold text-zinc-50">全局搜索</h1>
        <p className="text-sm text-zinc-300 leading-relaxed">
          按照 ADR-003，正式搜索将基于构建期生成的公开文章索引与 MiniSearch，并在 v0.3.0
          验证中文分词、同义词、英文名称与简称召回。
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3">
        <label htmlFor="search-placeholder" className="block text-sm font-medium text-zinc-200">
          搜索框占位（未连接索引）
        </label>
        <input
          id="search-placeholder"
          type="search"
          disabled
          placeholder="搜索词条功能将在 v0.3.0 上线..."
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-400 placeholder:text-zinc-500 disabled:cursor-not-allowed"
        />
        <p className="text-xs text-zinc-400">
          未审核草稿不会进入索引。你可以先查看{" "}
          <Link href="/wiki/demo" className="text-amber-400 underline underline-offset-4">
            Wiki 详情占位页
          </Link>{" "}
          或{" "}
          <Link href="/passive-tree" className="text-amber-400 underline underline-offset-4">
            天赋树示例校验页
          </Link>
          。
        </p>
      </div>
    </div>
  );
}
