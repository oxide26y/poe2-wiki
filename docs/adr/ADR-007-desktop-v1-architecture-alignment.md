# ADR-007：Desktop V1.0 设计系统与现行架构对齐边界

> **状态**：`Accepted（2026-12-15 · 项目负责人批准全部推荐方案）`  
> **关联冲突**：[CONFLICT-REPORT.md](../design/CONFLICT-REPORT.md)（`C-01` – `C-07`）  
> **相关历史 ADR**：[ADR-001](../decisions/ADR-001-web-first.md)、[ADR-005](../decisions/ADR-005-passive-tree-renderer.md)、[ADR-006](../decisions/ADR-006-passive-tree-pathfinding.md)

---

## 1. 背景

仓库已完成 PoE2 Wiki `v0.1.0`–`v1.7.0` 增量交付（包含 4,481 节点官方主树 + 26 升华分支、12 职业、1,248 技能、2,030 装备、13 篇机制词条与 Vaal Codex v1.4+ 暗金样式）。新引入的 Desktop V1.0 规划（152 项任务）在视觉 Token、渲染引擎、目录结构、首页形态及部分功能范围上与现行工程存在 7 项显式冲突。

## 2. 已批准的核心决策（2026-12-15）

### 决策 A：天赋树渲染容器（`C-01` / `TREE-003`）— 已采纳推荐方案
- **已批准方案**：保留 [ADR-005](../decisions/ADR-005-passive-tree-renderer.md) 已验证的 **HTML5 Canvas 2D** 作为 `TREE-003` 默认渲染容器，通过样式与图层增强（节点分层尺寸、发光、多方案路线颜色、`MiniMap`）实现 Desktop V1.0 视觉要求，**不引入 `pixi.js`**。

### 决策 B：Design Tokens 渐进迁移策略（`C-02` / `TOKEN-001..010`）— 已采纳推荐方案
- **已批准方案**：Sprint 01 在 `src/design-system/tokens/*.css` 建立 Desktop V1.0 Token（`#080B10` / `#D4B780` / `#9860D9` / 衬线字体栈），通过 `.ds-theme` 作用域与 `--ds-*` 变量先在 `/design-system` 展示站独立验证；Sprint 03–04 布局切换时再统一映射 `src/app/globals.css`，避免在 Sprint 01–02 破坏现网页面。

### 决策 C：导航入口与首页内嵌工作台范围（`C-03`）— Web PC 响应式网页版对齐裁决
- **已确认范围（2026-12-15）**：项目按 **Next.js 响应式 Web 应用**（Web PC + Mobile Web 共用代码库，不开发独立桌面客户端 / Electron）推进：
  - **Sprint 03（`LAYOUT-001..010`）**：在 `src/design-system/layout/` 下新建 Web PC 布局壳层组件，**完整保留现有全部 7 个真实 Web 路由**（`/`、`/search`、`/mechanics`、`/classes`、`/skills`、`/items`、`/passive-tree`）与 `< 768px` 移动端底部导航；先在隔离预览路由 `/design-system/sprint-03` 完成布局、交互与多视口回归验收，暂不切换现网 `src/components/layout/app-shell.tsx` 与 `src/app/page.tsx`。
  - **Sprint 04（`HOME-*`）**：待 Sprint 03 验收通过后，再依据参考图与 7 路由能力推进首页工作台聚合与现网路由切换评审。

### 决策 D：造价估算与示例代码边界（`C-04` / `ANALYSIS-006..008`）— 已采纳推荐方案
- **已批准方案**：遵循 `AGENTS.md` 规则 10，禁止伪造实时交易行价格；Sprint 05 实现 `BudgetOverview` / `CurrencyValue` 时，仅展示显式标注 `示例数据 · 非实时市价` 的静态模板或支持用户本地自定义估值输入。

### 决策 E：目录结构与依赖引入许可（`C-05` / `C-06` / `INIT-006` / `INIT-009`）— 已采纳推荐方案
- **已批准方案**：
  - 建立 `src/design-system/` 目录承载 Desktop V1.0 Tokens、装饰原语、基础组件及桌面组件，与现有 `src/domain/*`、`src/services/*`、`src/features/*` 并存并逐步迁移。
  - 不引入 `TanStack Query` 与 `pixi.js`；`INIT-006`（Storybook）延后至 Sprint 06（`SHOW-012`）结合 React 19.3 / Next 16.5 / Tailwind 4 / TS 6 兼容性一并评估落地，Sprint 01–05 使用 Next.js App Router `/design-system/*` 展示页承载 UI Kit 预览与验收。

## 3. 后果与约束

Sprint 00 保持现网业务代码与历史 ADR 原样不变；Sprint 01 仅在 `src/design-system/`、`public/assets/decorations/` 与 `/design-system/sprint-01` 增量实施 Tokens 与装饰系统，确保现网页面与既有 66 项单测 / 200 项 E2E 零回归。
