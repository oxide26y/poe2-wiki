import fs from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { validatePassiveTreeGraph } from "@/domain/passive-tree";
import { PassiveTreeShowcase } from "./passive-tree-showcase";

export const metadata: Metadata = {
  title: "天赋树组件 Showcase（SHOW-009） · PoE2 Wiki 设计系统",
  description:
    "展示 Web PC V1.0 HTML5 Canvas 2D 天赋树画布组件：TreeCanvasStage、CanvasToolbar、MiniMap 与 A* 最短路径诊断。",
};

export default async function DesignSystemPassiveTreeShowcasePage() {
  const samplePath = path.join(process.cwd(), "data", "passive-tree", "sample-graph.json");
  const rawJson = await fs.readFile(samplePath, "utf8");
  const parsed: unknown = JSON.parse(rawJson);
  const validation = validatePassiveTreeGraph(parsed);

  if (!validation.ok) {
    return (
      <div className="ds-theme min-h-screen bg-[var(--ds-bg-base)] p-6 text-[var(--ds-text-primary)]">
        <h1 className="ds-type-section text-[var(--ds-gold-bright)]">
          SHOW-009 天赋树组件 Showcase 初始化失败
        </h1>
        <p className="mt-2 ds-type-small text-[var(--ds-danger)]">
          内置示例图数据校验失败，无法渲染天赋树 Showcase。
        </p>
      </div>
    );
  }

  return <PassiveTreeShowcase initialSampleGraph={validation.data} />;
}
