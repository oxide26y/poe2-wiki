import fs from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { validatePassiveTreeGraph } from "@/domain/passive-tree";
import { Sprint05Workbench } from "./sprint-05-workbench";

export const metadata: Metadata = {
  title: "Web PC V1.0 · Sprint 05 Passive Tree & Planner Workbench（TREE/PLAN/ALG/ANALYSIS/FAV）",
  description:
    "PoE2 Wiki Web PC V1.0 天赋树 Canvas 2D 画布、多路线规划对比、A* 路径优化、预算模板与本地收藏工作台隔离预览页。",
};

export default async function Sprint05WorkbenchPreviewPage() {
  const samplePath = path.join(process.cwd(), "data", "passive-tree", "sample-graph.json");
  const rawJson = await fs.readFile(samplePath, "utf8");
  const parsed: unknown = JSON.parse(rawJson);
  const validation = validatePassiveTreeGraph(parsed);

  if (!validation.ok) {
    return (
      <div className="ds-theme min-h-screen bg-[var(--ds-bg-base)] p-6 text-[var(--ds-text-primary)]">
        <h1 className="ds-type-section text-[var(--ds-gold-bright)]">
          Sprint 05 天赋树工作台初始化失败
        </h1>
        <p className="mt-2 ds-type-small text-[var(--ds-danger)]">
          内置示例图数据校验失败，无法初始化工作台。
        </p>
      </div>
    );
  }

  return <Sprint05Workbench initialSampleGraph={validation.data} />;
}
