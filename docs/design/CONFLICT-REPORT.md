# PoE2 Wiki Desktop V1.0 设计与架构冲突报告

> **生成阶段**：Sprint 00（工程审计与规范建立）  
> **处理原则**：本报告仅客观记录 Google Drive Desktop V1.0 规范/参考图与当前仓库既有架构/ADR 之间的冲突，提出可选裁决方案。**在项目负责人明确审批前，不得擅自修改设计方向或覆盖历史 ADR。**

---

## 冲突总览

| 编号 | 优先级 | 冲突主题 | 涉及规范/任务 | 涉及现行基线 | 状态 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `C-01` | **P0** | 天赋树渲染技术选型（PixiJS vs Canvas 2D） | `TREE-003`、Development Plan | `ADR-005`、`passive-tree-canvas.tsx` | 已按推荐方案裁决（ADR-007） |
| `C-02` | **P0** | 视觉 Token 体系分歧（Desktop V1.0 vs Vaal Codex v1.4+） | `TOKEN-001..010`、`DESIGN.md` | `src/app/globals.css`、`DESIGN-SPEC.md` | 已按推荐方案裁决（ADR-007） |
| `C-03` | **P0** | 导航栏结构、路由边界与首页定位分歧 | `LAYOUT-002..005`、`HOME-001..010`、参考图 | `app-shell.tsx`（7 路由）、`page.tsx` | **Web 版对齐已裁决（ADR-007）**：保留全部 7 路由与 `< 768px` 移动端底部导航，先在 `/design-system/sprint-03` 隔离预览 |
| `C-04` | **P0** | 构筑造价/通货预算数据的真实性红线 | `ANALYSIS-006..008`、参考图 | `AGENTS.md` 规则 10、`PRODUCT.md` | 已按推荐方案裁决（ADR-007） |
| `C-05` | **P1** | 代码目录与文档目录组织分歧 | `INIT-009`、`Multi-Agent-Workflow` | `docs/architecture/DIRECTORY.md`、`docs/decisions/` | 已按推荐方案裁决（ADR-007） |
| `C-06` | **P1** | 新增工程依赖与 React 19 / Next 16 / TS 6 兼容性 | `INIT-006`（Storybook）、TanStack Query、PixiJS | `package.json`、`AGENTS.md` 规则 3 | Storybook 延后至 S06 评估（ADR-007） |
| `C-07` | **P1** | Playwright 多视口基线缺口 | `LAYOUT-001..010`、`QA-009` | `playwright.config.ts` | S03 起扩展桌面多视口测试集 |

---

## 详细冲突分析与建议方案

### C-01（P0）：天赋树渲染引擎 — PixiJS vs 已验证 HTML5 Canvas 2D

- **新规范要求**：`POE2-Desktop-Development-Plan.md` 与任务 `TREE-003` 要求「PixiJS 渲染容器（Canvas/WebGL）」。
- **现行架构与事实**：
  - [ADR-005-passive-tree-renderer.md](../decisions/ADR-005-passive-tree-renderer.md) 已完成 1,600 节点压测选型并正式定稿 **HTML5 Canvas 2D**（60.1–60.3 fps，零第三方体积，保留 PixiJS 作为万级特效候选）。
  - 现网 [passive-tree-canvas.tsx](../../src/features/passive-tree/passive-tree-canvas.tsx) 已针对 PoE2 `1.0.0` 官方 **4,481 节点 / 5,181 连线 / 1,430 条轨道弧线 + 26 门升华（506 节点）** 实现完整交互：指针锚点非被动滚轮缩放、多指触屏捏合、屏幕空间防重叠标签引擎、集群批量高亮、悬停卡片与全屏模式。
  - 当前 `package.json` **未安装 `pixi.js`**，且现有大量单测与 E2E 测试（`m02-touch-interactions`、`real-poe2-tree`、`v140-visual-polish`）均依赖现有 Canvas 2D 实现。
- **可行方案**：
  - **方案 A（推荐）**：延续 `ADR-005` 的 HTML5 Canvas 2D 作为 `TREE-003` 核心渲染容器，在其上迭代 Desktop V1.0 视觉样式（节点尺寸/渐变/发光、`MiniMap`、多路线着色与叠加）；如需更新规划口径，通过新 ADR 明确 Canvas 2D 履行 `TREE-003`。
  - **方案 B**：引入 `pixi.js` 重写渲染容器并迁移现有弧线、防叠字标签与多指手势状态机（需承担约 150KB+ 包体积、WebGL Context Lost 处理及 E2E 重写成本）。

---

### C-02（P0）：Design Tokens 与视觉语言分歧

- **新规范要求**（`POE2-Desktop-Design-System.md`）：
  - 画布与面板更冷峻深邃：`#080B10`（`bg-base`）、`#0C1016`（`bg-sidebar`）、`#10151C`（`bg-panel`）、`#151B23`（`bg-card`）；引入星界紫/蓝（`#9860D9` / `#637CE8`）与青色路线渐变（`#61D8D6`）。
  - 字体要求 `Noto Serif SC` / `Cinzel`（标题）+ `Noto Sans SC` / `Inter`（正文）+ `JetBrains Mono`（数值）。
  - 圆角收敛为极小的 `2 / 4 / 6 px`；侧栏收窄至 `144px`；顶栏升至 `112px`。
- **现行基线**（[src/app/globals.css](../../src/app/globals.css) 与 [DESIGN-SPEC.md](DESIGN-SPEC.md)）：
  - 暖炭黑 + 瓦尔古铜金：`#111112`、`#17171c`、`#1e1e24`、`#242630`、`#d3bc8e`、`#e6d2aa`、`#684d2f`。
  - 使用系统无衬线字体栈，圆角普遍为 `rounded-xl`（12px）/ `rounded-2xl`（16px）/ `rounded-full` 胶囊，侧栏 `224px`（`md:w-56`），顶栏 `56px`（`h-14`）。
- **可行方案**：
  - **方案 A（推荐）**：Sprint 01 新建 `src/design-system/tokens/*.css` 定义 Desktop V1.0 全量 CSS Variables，先在 `/design-system` 展示站与新桌面组件中独立验证；待 Sprint 03–04 完整切换布局时，将 `globals.css` 语义变量（`--background`、`--card`、`--accent` 等）统一映射到新 Token，同时保证移动端阅读对比度红线不被破坏。
  - **方案 B**：在 Sprint 01 直接覆盖 `globals.css`（风险：会瞬间改变现有首页、`/skills`、`/items`、`/classes` 观感并可能影响现存视觉测试）。

---

### C-03（P0）：导航结构、路由入口与首页产品定位

- **参考图与新规范**：
  - 参考图左侧导航共 **6 项**：`首页`、`赛季`、`热门BD`、`天赋规划`、`机制`、`地图`。
  - 参考图首页集成「星界观测赛季 Banner + 3 列数据库入口（技能/装备/百科）+ 本期精选 BD 横幅 + **嵌入式三栏天赋规划器与右侧收藏面板**」。
- **现行应用**：
  - 全站共有 **7 个已上线路由**：`首页 (/)`、`搜索 (/search)`、`机制 (/mechanics)`、`职业 (/classes)`、`技能 (/skills)`、`装备 (/items)`、`天赋树 (/passive-tree)`（移动端底部导航为 7 格 `grid-cols-7`）。
  - **当前仓库无 `赛季`、无 `热门BD` 榜单数据、无 `地图（Endgame Atlas）` 数据**（仅存在草稿文件 `content/mechanics/_draft-endgame-atlas.md`）。
  - 现有首页为内容门户（Hero 搜索 + 8 宫格快捷导航 + 2×2 专题 + 机制精选 Tabs + 版本公告 + 热门直达），完整规划器位于 `/passive-tree`。
- **需人工裁决项**：
  1. 桌面侧栏应保留现有 7 个真实业务入口（`/classes`、`/skills`、`/items` 均已真实上线），还是调整为参考图 6 项（若选 6 项，`职业` 归属何处？`赛季`/`热门BD`/`地图` 阶段性跳转 `/mechanics` 还是显式标注规划占位）？
  2. PC 首页是否内嵌实时交互天赋规划器（可能引入首页首屏 JS/4,481 节点包体积加载，需评估对 LCP 与现有 `tests/e2e/wiki-and-search.spec.ts` 选择器 `home-search-input` / `home-quick-nav` / `home-topic-grid` 的影响）？

---

### C-04（P0）：预算概览与通货造价数据的真实性边界

- **新规范与参考图**：`ANALYSIS-006..008`（`BudgetOverview`、`CurrencyValue`、`预算构建详情`）以及参考图中的「约 25–40 神圣石」「核心装备 (3 件) 约 18–28 神圣石」与「赛季 BD 造价」。
- **现行规范红线**：
  - [AGENTS.md](../../AGENTS.md) 规则 10：「游戏数据必须记录来源、适用版本和验证状态；**不能编造数据**」。
  - [PRODUCT.md](../product/PRODUCT.md) L26：「暂不做……**实时交易价格**等复杂功能」。
  - 仓库 `data/items/poe2-1.0.0.json` 仅包含底材与暗金词缀/属性，**不含交易市场通货价格**。
- **裁决建议**：明确批准 `ANALYSIS-006..008` 仅实现为**基于本地示例配置或用户手动填价的演示工作台（强制显著标注 `示例数据 · 非实时市价`）**，或将自动估值延后至后续接入官方/交易市价 API 的阶段。

---

### C-05（P1）：代码与文档目录规范分歧

- **新规范**：`POE2-Multi-Agent-Workflow.md` 与 `POE2-Desktop-Design-System.md` 要求 `src/design-system/{tokens,components/ui,decorative,layout/desktop,home,passive-tree,favorites}`、`public/assets/`、`docs/adr/`。
- **现行仓库**：业务代码位于 `src/features/{home,classes,items,skills,search,wiki,passive-tree}`、`src/components/{layout,ui,wiki}`、`src/domain/*`、`src/services/*`；历史 ADR 位于 `docs/decisions/ADR-001..006.md`。
- **裁决建议**：建议保留 `src/domain/*` 与 `src/services/*` 不动；保留 `docs/decisions/` 历史 ADR 不改；在 `docs/adr/` 建立新 ADR 与桥接索引（Sprint 00 已建立）；UI 组件层建议明确「`src/design-system/` 作为 Desktop V1.0 组件库根目录，`src/features/*` 通过包装/消费完成迁移」或「直接归并到 `src/components/`」（见 [ADR-007](../adr/ADR-007-desktop-v1-architecture-alignment.md)）。

---

### C-06（P1）：新增开发/运行时依赖与现有技术栈兼容性

- **新规范要求**：`INIT-006` 引入 `Storybook`；`Development Plan` 提及 `TanStack Query`、`PixiJS`。
- **现行依赖栈**：`next@^16.5.1`、`react@^19.3.1`、`tailwindcss@^4.3.5`、`typescript@^6.0.3`、`vitest@^5.1.2`。
- **潜在风险**：
  1. `AGENTS.md` 规则 3 要求「不随意引入依赖」。
  2. TypeScript `6.0.3` + React `19.3.1` + Next `16.5.1` + Tailwind CSS v4 组合较新，需人工批准 `INIT-006` 安装 Storybook（如 `@storybook/nextjs` / `@storybook/nextjs-vite`）并实测 Peer Dependency 与 `pnpm build` / `tsc --noEmit` 兼容性。
  3. 当前纯静态 JSON + 内存/客户端状态模型（Zustand + `fetch`）无需引入 `TanStack Query`（无复杂服务端分页缓存需求），建议暂缓引入以控制包体积。

---

### C-07（P1）：Playwright 视口配置与 Desktop V1.0 目标视口差异

- **新规范要求**：`LAYOUT-001..010` 与 `QA-009` 要求验证 `2560×1440`、`1920×1080`、`1440×1024`、`1280×800`、`1024×768`（以及移动端 `< 768`）。
- **现行配置**（[playwright.config.ts](../../playwright.config.ts)）：仅配置了 `360×800`、`390×844`、`768×1024`、`1280×800`、`1440×900` 共 5 个项目（缺少 `1024×768`、`1440×1024`、`1920×1080`、`2560×1440`）。
- **建议**：Sprint 00 已通过独立脚本补采 `1920×1080`、`1440×1024`、`1280×800`、`390×844` 视觉基线；建议在 Sprint 03（`LAYOUT-*`）实施前确认是否在 `playwright.config.ts` 新增桌面多视口 Project（并评估 CI 运行时长翻倍影响，或拆分为单独 `test:e2e:desktop` 脚本）。
