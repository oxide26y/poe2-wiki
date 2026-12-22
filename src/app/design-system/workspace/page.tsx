import fs from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { validatePassiveTreeGraph } from "@/domain/passive-tree";
import { WorkspaceShowcase } from "./workspace-showcase";

export const metadata: Metadata = {
  title: "工作台组件 Showcase（SHOW-010） · PoE2 Wiki 设计系统",
  description:
    "展示 Web PC V1.0 四区规划工作台：WorkspaceGrid、PlannerHeader、PlannerTabs、PlannerActions、RouteSidebar、RouteComparisonTable 与 BudgetOverview。",
};

export default async function DesignSystemWorkspaceShowcasePage() {
  const samplePath = path.join(process.cwd(), "data", "passive-tree", "sample-graph.json");
  const rawJson = await fs.readFile(samplePath, "utf8");
  const parsed: unknown = JSON.parse(rawJson);
  const validation = validatePassiveTreeGraph(parsed);

  if (!validation.ok) {
    return (
      <div className="ds-theme min-h-screen bg-[var(--ds-bg-base)] p-6 text-[var(--ds-text-primary)]">
        <h1 className="ds-type-section text-[var(--ds-gold-bright)]">
          SHOW-010 工作台组件 Showcase 初始化失败
        </h1>
        <p className="mt-2 ds-type-small text-[var(--ds-danger)]">
          内置示例图数据校验失败，无法渲染工作台 Showcase。
        </p>
      </div>
    );
  }

  return <WorkspaceShowcase initialSampleGraph={validation.data} />;
}
