# PoE2 Wiki Web PC V1.0 — Sprint 05 阶段开发报告

> **归档规范**：按《POE2 Wiki · Antigravity 开发报告模板》编制，仅记录真实代码、测试与归档事实。  
> **架构对齐**：严格遵循 [ADR-005](../../docs/decisions/ADR-005-passive-tree-canvas2d-over-svg.md) 与 [ADR-007](../../docs/adr/ADR-007-desktop-v1-architecture-alignment.md)（决策 A：采用 HTML5 Canvas 2D 零 `pixi.js`；决策 C：响应式 Web 单代码库；决策 D：预算模块显式标注 `示例模板 · 非实时市价`，不编造交易行市价）。

---

## 一、任务基本信息

- **Task ID**：`TREE-001..012`（12）、`PLAN-001..012`（12）、`ALG-001..010`（10）、`ANALYSIS-001..008`（8）、`FAV-001..008`（8），共 **50** 项
- **任务标题**：PoE2 Wiki Web PC V1.0 — Sprint 05 天赋树 Canvas 2D 渲染、路线规划与分析、A\* 算法及收藏系统
- **所属阶段**：Web PC S05
- **执行者**：Google Antigravity（Agent 06 Game Components + Swarm 协同验证）
- **执行日期**：2026-12-23
- **任务需求来源**：[DESIGN.md](../../DESIGN.md)、[ADR-007](../../docs/adr/ADR-007-desktop-v1-architecture-alignment.md)、[06-game-components.md](../../docs/agents/06-game-components.md) 与「02 任务数据库」
- **当前状态**：`待验收`（待人工终审；**严禁 Agent 直接标记 `已完成`**）

---

## 二、开发计划及完成情况

### 实际交付

1. **A\* 最短路径算法（`ALG-004`，并复用 `ALG-001..010` 全套图/路径/比较能力）**：
   - 新增 [src/domain/passive-tree/astar.ts](../../src/domain/passive-tree/astar.ts) 并从 [src/domain/passive-tree/index.ts](../../src/domain/passive-tree/index.ts) 导出 `findShortestPathAStar`、`AStarOptions`、`AStarPathResult`。
   - 基于节点 `(x, y)` 坐标构造可采纳且一致的欧氏启发函数，与 Dijkstra 最优代价一致，在官方 4,481 节点 PoE2 1.0.0 天赋树上单次求解 `< 200ms`（实测工作台 `3.9–4.2 ms`）。
2. **HTML5 Canvas 2D 天赋树组件族（`TREE-001..012`，[src/design-system/tree/index.ts](../../src/design-system/tree/index.ts)）**：
   - `TreeCanvasStage`（`TREE-003..009`, `TREE-012`）：复用 `PassiveTreeGraph`、`drawPassiveEdgePath`、`computeCursorAnchoredWheelTransform` 与 `computeCanvasLabelPlacements`，支持 4,481 节点分级绘制、`--ds-route-a..d` 多路线同屏叠加、`0.25x–4x` 指针锚定缩放、拖拽平移、节点选择与键盘导航、无障碍悬停提示；零 `pixi.js`、零旧硬编码色值。
   - `CanvasToolbar`（`TREE-010`）与 `MiniMap`（`TREE-011`，`132×96px` 实时缩略图与点击/拖拽重定位）。
3. **路线方案管理与分析/预算组件族（`PLAN-001..012`、`ANALYSIS-001..008`，[src/design-system/planner/index.ts](../../src/design-system/planner/index.ts)）**：
   - `plan-storage.ts`：Zod 校验 `RoutePlanRecordSchema` / `RoutePlanCollectionSchema`、`--ds-route-a..d` 槽位分配、CRUD、严格 JSON 导入导出校验（拒绝异常 JSON）及 `localStorage` SSR/容错持久化。
   - `PlannerHeader`、`PlannerTabs`（`天赋树` / `路线对比` / `预算构建`）、`PlannerActions`（含导入导出 `Dialog`）、`RouteSidebar`、`RoutePlanCard`。
   - `RouteComparisonTable`（直连 `comparePassiveRoutes` 输出点数/边权重/收益差、共同节点与差异节点、本地化属性增减）；`BudgetOverview` 与 `CurrencyValue`（强制显示 `示例模板 · 非实时市价` 徽标与 ADR-007 决策 D 免责说明，支持用户自定义预算估算）。
4. **本地收藏系统（`FAV-001..008`，[src/domain/favorites/index.ts](../../src/domain/favorites/index.ts) & [src/design-system/favorites/index.ts](../../src/design-system/favorites/index.ts)）**：
   - `FavoritesStoreSchema`（`builds` / `equipment` / `passivePlans`，持久化键 `poe2wiki.favorites.v1`，安全 SSR 与损坏 JSON 回退）。
   - `FavoritesPanel`（`264px` 标准宽栏，`1024×768` 及移动端自动收起为 `Drawer`）、`FavoritesTabs`、`FavoriteBuildItem`、`FavoriteEquipmentItem`、`FavoritePassivePlanItem`。
5. **工作台组装、组件规范与测试资产**：
   - 新增 [/design-system/sprint-05](../../src/app/design-system/sprint-05/page.tsx) 与 [sprint-05-workbench.tsx](../../src/app/design-system/sprint-05/sprint-05-workbench.tsx)，并在 [app-shell.tsx](../../src/components/layout/app-shell.tsx) 仅将 `/design-system/sprint-05` 加入独立预览直出（不触碰现网生产路由及 Sprint 01–04）。
   - 新增 14 段规范 [docs/design/GAME-COMPONENTS.md](../../docs/design/GAME-COMPONENTS.md)、4 份单测（20 项）与 1 份 E2E 规范 [tests/e2e/sprint-05-workbench.spec.ts](../../tests/e2e/sprint-05-workbench.spec.ts)（10 项）。

---

## 三、代码与测试证据

- **GitHub 仓库**：`oxide26y/poe2-wiki`
- **基线 Commit**：`2b6a85a`（Sprint 05 变更处于本地工作区待人工审核后提交，未触碰 `.gitignore`、`playwright.config.ts`、`scripts/crawler/` 等受保护文件）
- **全量验证门禁结果**（详见 [S05-TEST-REPORT.md](S05-TEST-REPORT.md)）：
  - `pnpm lint`、`pnpm typecheck`、`pnpm format:check`、`pnpm validate:data`、`pnpm validate:content` 全部退出码 `0`
  - `pnpm test`：**24 个测试文件 / 101 项单测全通过**（`2.66s`）
  - `pnpm build`：Next.js `16.5.1`（Turbopack）**49 条静态/SSG 页面与动态路由构建成功**
  - Playwright 全量 E2E（端口 `3105`，`serviceWorkers: "block"`，因 Windows 保留端口 `2910–3009` 拦截 `3000`）：**240 / 240 项 E2E 全通过**（`1.4m`）
- **6 视口（7 张）真实浏览器截图**：`2560×1440`、`1920×1080`、`1440×1024`（+ 整页）、`1280×800`、`1024×768`、`390×844` 全部 HTTP `200`、零报错、零横向溢出。

---

## 四、风险、依赖和阻塞

- **无 Sprint 05 阻塞项**：50 项任务全部通过静态检查、数据/内容校验、101 项单测、49 路由生产构建、240 项全量 E2E 与 6 视口截图复检。
- **已知非阻塞优化项（留待 Sprint 06 联调处理）**：`1440×1024` 四栏紧凑模式下，右侧收藏栏「天赋方案」标签略窄且画布底部图例接近 `MiniMap` 左缘，不影响功能且零横向溢出。
- **阶段门禁边界**：当前所有 Sprint 05 组件仅在 `/design-system/sprint-05` 独立工作台验证，尚未切换现网 `/passive-tree` 与全局壳层，待人工验收后再推进 Sprint 06 集成与切换。

---

## 五、交付与审核

- **Agent 建议状态**：`TREE-001..012`、`PLAN-001..012`、`ALG-001..010`、`ANALYSIS-001..008`、`FAV-001..008`（共 50 项）→ **`待验收`**
- **提交人**：Google Antigravity
- **提交时间**：2026-12-23
- **人工审核人**：待项目负责人审核
- **Google Drive 归档链接**：[Sprint-05 归档目录](https://drive.google.com/drive/folders/1HK0StdPl0zERbrUjYMc5NvdoKE71FBwF)
- **下一步（Sprint 06 建议）**：
  - 人工验收 Sprint 05 天赋树工作台与视觉截图后提交本地变更，并启动 Sprint 06 生产路由集成、性能/无障碍终检与 `1440×1024` 侧栏细节打磨。
