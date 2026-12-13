import Link from "next/link";
import { BookOpen } from "lucide-react";

export const metadata = {
  title: "游戏机制百科",
};

export default function MechanicsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs text-zinc-300">
          <BookOpen className="h-3.5 w-3.5 text-amber-400" aria-hidden />
          <span>v0.2.0 计划功能 · 占位页面</span>
        </div>
        <h1 className="text-2xl font-bold text-zinc-50">游戏机制百科</h1>
        <p className="text-sm text-zinc-300 leading-relaxed">
          机制百科将从 <code className="text-amber-300">content/mechanics/</code> 读取已核实（
          <code className="text-amber-300">status: published</code>）的 Markdown
          文章，并展示来源、适用游戏版本与最后核实时间。
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-2">
        <h2 className="text-base font-semibold text-zinc-100">当前尚无已发布机制词条</h2>
        <p className="text-sm text-zinc-400 leading-relaxed">
          依据协作规范，AI 不得编造游戏机制数值或将未核实草稿发布到公开页面。你可以预览{" "}
          <Link href="/wiki/freeze" className="text-amber-400 underline underline-offset-4">
            /wiki/freeze（占位路由）
          </Link>
          。
        </p>
      </div>
    </div>
  );
}
