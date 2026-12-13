import fs from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { validatePassiveTreeGraph } from "@/domain/passive-tree";
import { PassiveTreePlanner } from "@/features/passive-tree/passive-tree-planner";

export const metadata = {
  title: "天赋树规划器（PoE2 1.0.0）",
};

interface PassiveTreePageProps {
  searchParams?: Promise<{ dataset?: string; node?: string }>;
}

export default async function PassiveTreePage({ searchParams }: PassiveTreePageProps) {
  const resolved = searchParams ? await searchParams : {};
  const initialMode = resolved.dataset === "sample" ? "sample" : "official";
  const initialFocusNodeId = typeof resolved.node === "string" ? resolved.node : undefined;

  const samplePath = path.join(process.cwd(), "data", "passive-tree", "sample-graph.json");
  const rawJson = await fs.readFile(samplePath, "utf8");
  const parsed: unknown = JSON.parse(rawJson);
  const result = validatePassiveTreeGraph(parsed);

  if (!result.ok) {
    return (
      <section className="rounded-xl border border-red-500/40 bg-red-500/10 p-5 text-sm text-red-200 space-y-2">
        <h1 className="text-xl font-bold">天赋树规划器（PoE2 1.0.0）</h1>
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
          <h1 className="text-2xl font-bold text-zinc-50">天赋树规划器（PoE2 1.0.0）</h1>
          <p className="text-sm text-zinc-300">
            Canvas 2D 交互渲染 · 官方 PoE2 1.0.0 天赋树 · 多目标连通与收益预算规划 · JSON
            导入导出校验。
          </p>
        </div>
        <Link
          href="/passive-tree/benchmark"
          className="text-xs text-amber-400 underline underline-offset-4 shrink-0"
        >
          查看 T01 渲染选型基准页
        </Link>
      </div>

      <PassiveTreePlanner
        initialSampleGraph={result.data}
        initialMode={initialMode}
        initialFocusNodeId={initialFocusNodeId}
      />
    </div>
  );
}
