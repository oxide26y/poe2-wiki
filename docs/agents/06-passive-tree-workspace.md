# Agent 06 · Passive Tree & Workspace 任务书

- **阶段**：`S05`（核心工具工作台）
- **关联任务**：`TREE-001` – `TREE-012`、`PLAN-001` – `PLAN-012`、`ALG-001` – `ALG-010`、`ANALYSIS-001` – `ANALYSIS-008`、`FAV-001` – `FAV-008`
- **职责范围**：
  1. 严格复用既有 `src/domain/passive-tree/*` 纯 TS 图模型、轨道弧线、`BFS/Dijkstra/Steiner MST` 算法、`comparePassiveRoutes` 与 `Zod` 导出导入链路，不重写已验证算法。
  2. 扩展桌面工作台 UI：`PlannerHeader/Tabs/Actions`、`RouteSidebar`（多方案显隐切换）、`MiniMap`（132×96px）、`RouteComparisonTable`、`BudgetOverview/CurrencyValue`（未接入真实市价前强制标记示例数据）与右侧 `FavoritesPanel`（BD / 装备 / 天赋方案本地持久化）。
  3. 编写 `docs/design/GAME-COMPONENTS.md`。
- **前置依赖**：`CONFLICT-REPORT C-01 / C-04`（渲染引擎 Canvas 2D vs PixiJS、预算示例数据策略）人工裁决。
