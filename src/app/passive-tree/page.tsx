import fs from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { decodeShareQueryParams, validatePassiveTreeGraph } from "@/domain/passive-tree";
import { PassiveTreePlanner } from "@/features/passive-tree/passive-tree-planner";

export const metadata = {
  title: "天赋树规划器（PoE2 1.0.0）",
};

interface PassiveTreePageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default async function PassiveTreePage({ searchParams }: PassiveTreePageProps) {
  const rawParams = searchParams ? await searchParams : {};
  const shareParams = decodeShareQueryParams(rawParams);
  const initialMode = shareParams.dataset === "sample" ? "sample" : "official";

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
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#17171c] p-4 sm:p-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-zinc-50">天赋树规划器（PoE2 1.0.0）</h1>
          <p className="text-sm text-zinc-300">
            Canvas 2D 交互渲染 · 官方 PoE2 1.0.0 主树与 26 升华分支 · 中英双语搜索 · URL 一键分享。
          </p>
        </div>
        <Link
          href="/passive-tree/benchmark"
          className="text-xs text-[#d3bc8e] hover:text-[#e6d2aa] underline underline-offset-4 shrink-0"
        >
          查看 T01 渲染选型基准页
        </Link>
      </div>

      <PassiveTreePlanner
        initialSampleGraph={result.data}
        initialMode={initialMode}
        initialFocusNodeId={shareParams.node}
        initialShareParams={shareParams}
      />
    </div>
  );
}
