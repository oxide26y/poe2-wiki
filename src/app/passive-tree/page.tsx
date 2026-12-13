import fs from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { GitFork } from "lucide-react";
import { validatePassiveTreeGraph } from "@/domain/passive-tree";

export const metadata = {
  title: "天赋树规划器（示例验证）",
};

export default async function PassiveTreePage() {
  const samplePath = path.join(process.cwd(), "data", "passive-tree", "sample-graph.json");
  const rawJson = await fs.readFile(samplePath, "utf8");
  const parsed: unknown = JSON.parse(rawJson);
  const result = validatePassiveTreeGraph(parsed);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-300">
          <GitFork className="h-3.5 w-3.5" aria-hidden />
          示例数据（非真实游戏数据）
        </span>
        <span className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs text-zinc-300">
          D03 图规范校验
        </span>
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-zinc-50">天赋树规划器（S0 占位验证）</h1>
        <p className="text-sm text-zinc-300 leading-relaxed">
          本页面在服务端通过 <code className="text-amber-300">src/domain/passive-tree</code> 纯
          TypeScript + Zod 校验器读取并验证{" "}
          <code className="text-amber-300">data/passive-tree/sample-graph.json</code>
          ；正式图渲染（T01/T02）与路径规划（A01/A02）将在后续任务实现。{" "}
          <Link
            href="/passive-tree/benchmark"
            className="text-amber-400 underline underline-offset-4"
          >
            查看 T01 渲染选型基准页
          </Link>
        </p>
      </div>

      {result.ok ? (
        <section className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
              <p className="text-xs text-zinc-400">职业起点（classStarts）</p>
              <p className="mt-1 text-2xl font-bold text-zinc-50">
                {result.data.classStarts.length}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
              <p className="text-xs text-zinc-400">节点数量（nodes）</p>
              <p className="mt-1 text-2xl font-bold text-zinc-50">{result.data.nodes.length}</p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
              <p className="text-xs text-zinc-400">连线数量（edges）</p>
              <p className="mt-1 text-2xl font-bold text-zinc-50">{result.data.edges.length}</p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-2 text-sm">
            <p className="font-medium text-emerald-400">Zod 图数据校验通过</p>
            <p className="text-zinc-300">
              Schema 版本：{result.data.metadata.schemaVersion} · 数据状态：
              {result.data.metadata.status}（isSample={String(result.data.metadata.isSample)}）
            </p>
            {result.data.metadata.disclaimer ? (
              <p className="text-xs text-zinc-400">{result.data.metadata.disclaimer}</p>
            ) : null}
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-red-500/40 bg-red-500/10 p-5 text-sm text-red-200 space-y-2">
          <p className="font-semibold">示例图数据校验失败</p>
          <ul className="list-disc pl-5 space-y-1">
            {result.errors.map((err, idx) => (
              <li key={`${err.code}-${idx}`}>
                [{err.code}] {err.path}: {err.message}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
