import fs from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { validatePassiveTreeGraph } from "@/domain/passive-tree";
import { PassiveTreePlanner } from "@/features/passive-tree/passive-tree-planner";

export const metadata = {
  title: "天赋树规划器（S1 示例原型）",
};

export default async function PassiveTreePage() {
  const samplePath = path.join(process.cwd(), "data", "passive-tree", "sample-graph.json");
  const rawJson = await fs.readFile(samplePath, "utf8");
  const parsed: unknown = JSON.parse(rawJson);
  const result = validatePassiveTreeGraph(parsed);

  if (!result.ok) {
    return (
      <section className="rounded-xl border border-red-500/40 bg-red-500/10 p-5 text-sm text-red-200 space-y-2">
        <h1 className="text-xl font-bold">天赋树规划器（S1 示例原型）</h1>
        <p className="font-semibold">内置示例图数据校验失败</p>
        <ul className="list-disc pl-5 space-y-1">
          {result.errors.map((err, idx) => (
            <li key={`${err.code}-${idx}`}>
              [{err.code}] {err.path}: {err.message}
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-zinc-50">天赋树规划器（S1 示例原型）</h1>
          <p className="text-sm text-zinc-300">
            Canvas 2D 交互渲染 · 节点搜索 · 多目标连通与收益预算规划 · JSON 导入校验（仅示例数据）。
          </p>
        </div>
        <Link
          href="/passive-tree/benchmark"
          className="text-xs text-amber-400 underline underline-offset-4 shrink-0"
        >
          查看 T01 渲染选型基准页
        </Link>
      </div>

      <PassiveTreePlanner initialSampleGraph={result.data} />
    </div>
  );
}
