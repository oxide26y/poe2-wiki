# PoE2 Wiki Desktop V1.0 — Sprint 00 工程审计报告

> **任务阶段**：Desktop V1.0 · Sprint 00（`INIT-001` – `INIT-012`）  
> **审计日期**：2026-12-15  
> **审计基线**：分支 `main` · Commit `20571b9`（`v1.7.0`）  
> **未提交工作区保护**：完整保留用户现有未提交改动，未做任何覆盖、回退或暂存。

---

## 1. Git 分支与工作区状态

- **当前分支**：`main`（与 `origin/main` 对齐，历史涵盖 `v0.1.0` 至 `v1.7.0`）
- **最近 5 次提交**：
  - `20571b9` — `feat(v1.7.0): add PoE2 1.0.0 equipment and uniques compendium (/items)`
  - `31bb54c` — `feat(v1.6.0): add BD skill linker and unify build sharing loop`
  - `3316068` — `feat(v1.5.1): enrich skill combat stats and add 3 verified mechanics guides`
  - `b93372d` — `feat(v1.5.0): add PoE2 1.0.0 skills and support gems atlas (/skills)`
  - `fd3b68c` — `docs(design): add Vaal Codex dark-gold design specification`
- **已有未提交修改（Sprint 00 严格原样保留）**：
  - `M .gitignore`（新增 `crawl-output/`、`__pycache__/`、`*.py[cod]`）
  - `M .prettierignore`（新增 `crawl-output`）
  - `M eslint.config.mjs`（新增 `crawl-output/**`）
  - `?? scripts/crawler/`（Python 爬虫与本地查看器脚本，未追踪）

---

## 2. 技术架构与 `package.json` 审计

### 2.1 分层架构

仓库采用标准 Next.js App Router 分层架构（无独立后端、无数据库、无 Monorepo）：

- **路由与展示层（`src/app/`）**：Server Components 优先，动态搜索/交互工作台使用 Client Components。
- **共享 UI 与布局（`src/components/`）**：`layout/`、`ui/`、`wiki/`。
- **业务特性层（`src/features/`）**：`home/`、`search/`、`wiki/`、`classes/`、`skills/`、`items/`、`passive-tree/`。
- **纯 TS 领域核心（`src/domain/`）**：零框架依赖，涵盖 `passive-tree/`、`skills/`、`items/`、`classes/`、`wiki/`、`search/`、`pwa/`、`manifest/`。
- **服务与仓储层（`src/services/`）**：`wiki-repository.ts`、`passive-tree-adapter.ts`、`search-index-builder.ts`。
- **构建产物（`src/generated/`）**：`search-index.json`（构建期脚本生成，禁止手改）。

### 2.2 `package.json` 核查（`name: "poe2-wiki"`, `version: "1.7.0"`）

- **核心依赖**：`next@^16.5.1`、`react@^19.3.1`、`react-dom@^19.3.1`、`zod@^4.6.7`、`zustand@^5.1.0`、`minisearch@^7.2.0`、`lucide-react@^1.91.0`、`gray-matter@^4.0.3`、`react-markdown@^10.1.0`、`remark-gfm@^4.0.1`、`class-variance-authority@^0.7.1`、`clsx@^2.1.1`、`tailwind-merge@^3.7.3`。
- **开发依赖**：`typescript@^6.0.3`、`tailwindcss@^4.3.5`、`@tailwindcss/postcss@^4.3.5`、`eslint@^9.39.5`、`eslint-config-next@^16.5.1`、`prettier@^3.10.2`、`vitest@^5.1.2`、`@playwright/test@^1.66.0`、`tsx@^4.23.15`。
- **关键缺口（对比 Desktop V1.0 规划）**：未安装 `storybook`、`pixi.js`、`@tanstack/react-query`（详见 [CONFLICT-REPORT.md](../../docs/design/CONFLICT-REPORT.md) C-01/C-06）。
- **已配置脚本**：`dev`、`build`（`pnpm build:search-index && next build`）、`start`、`lint`、`typecheck`、`format:check`、`validate:data`、`validate:content`、`build:search-index`、`import:poe2-*`、`diff:data`、`bench:a01`、`bench:a05`、`test`、`test:e2e`。

---

## 3. 已有页面、API 路由与组件清单

### 3.1 页面路由（9 个）

- `/`（[src/app/page.tsx](../../src/app/page.tsx)）— Vaal Codex 双栏首页门户
- `/search`（[src/app/search/page.tsx](../../src/app/search/page.tsx)）— 双语全局检索
- `/mechanics`（[src/app/mechanics/page.tsx](../../src/app/mechanics/page.tsx)）— 游戏机制百科目录
- `/wiki/[slug]`（[src/app/wiki/[slug]/page.tsx](../../src/app/wiki/[slug]/page.tsx)）— 机制详情（含折叠 TOC 与响应式表格）
- `/classes` 与 `/classes/[classId]` — 12 职业与 26 升华图鉴
- `/skills` — 1,248 颗主动与辅助技能宝石图鉴
- `/items` — 2,030 件装备底材与暗金图鉴
- `/passive-tree` 与 `/passive-tree/benchmark` — 交互式天赋树规划器与 T01 渲染压测页

### 3.2 静态 API 与元数据路由（9 个）

- `GET /api/passive-tree/official`、`/api/passive-tree/ascendancies`、`/api/classes`、`/api/skills`、`/api/items`、`/api/search/index`
- `src/app/manifest.ts`、`src/app/robots.ts`、`src/app/sitemap.ts`

### 3.3 已有组件清单

- **布局与 UI（`src/components/`）**：`AppShell`、`BackToTopButton`、`PwaRegistrar`、`Button`（cva 4 变体）、`OrnateNoticeBox`、`SectionHeading`、`ArticleToc`、`ResponsiveMarkdownTable`。
- **特性组件（`src/features/`）**：`HomeArticleTabs`、`GlobalSearch`、`MechanicsDirectory`、`ClassesDirectory`、`SkillsDirectory`、`ItemsDirectory`、`PassiveTreePlanner`、`PassiveTreeCanvas`、`SkillLinkerPanel`、`RenderBenchmark`、辅助模块 `canvas-edge-draw.ts`、`canvas-label-layout.ts`、`canvas-wheel-zoom.ts`、`build-card-exporter.ts`。
- **shadcn/ui 配置（[components.json](../../components.json)）**：`style: "new-york"`、`rsc: true`、`cssVariables: true`、`iconLibrary: "lucide"`。

---

## 4. 已有 Design Tokens 审计

定义于 [src/app/globals.css](../../src/app/globals.css) 与 [docs/design/DESIGN-SPEC.md](../../docs/design/DESIGN-SPEC.md)（Vaal Codex Dark-Gold v1.4+）：

- **表面层级**：`--surface-canvas: #111112`、`--surface-p1: #17171c`、`--surface-p2: #1e1e24`、`--surface-p3: #242630`。
- **强调与边框**：`--gold-accent: #d3bc8e`、`--gold-bright: #e6d2aa`、`--gold-bronze: #684d2f`、`--gold-surface: rgba(211,188,142,0.1)`、`--line-subtle: rgba(255,255,255,0.08)`、`--line-gold: rgba(211,188,142,0.28)`、`--border: #2b2c35`。
- **样式工具类**：`.codex-surface`、`.codex-card`、`.codex-ornate-box`、`.no-scrollbar`。
- **差异说明**：组件内仍大量存在直接写入的 Tailwind 任意色值（如 `bg-[#2b2417]`、`text-zinc-300`），且未定义独立字体、字号、间距、阴影、动效 CSS Tokens（详见 [CONFLICT-REPORT.md](../../docs/design/CONFLICT-REPORT.md) C-02）。

---

## 5. 已有天赋树渲染引擎与路线优化算法

### 5.1 渲染引擎（`src/features/passive-tree/` & `ADR-005`）

- **技术选型**：**HTML5 Canvas 2D**（`ADR-005` 1,600 节点实测 60.1–60.3 fps，淘汰了 8.6–9.2 fps 的全量 SVG DOM；保留 PixiJS 为可选候选）。
- **核心能力**：
  - 高清 `devicePixelRatio` 缩放与 Viewport Culling。
  - 真实同心轨道弧线（[canvas-edge-draw.ts](../../src/features/passive-tree/canvas-edge-draw.ts) `drawPassiveEdgePath`，主树 1,430 条、升华 83 条）。
  - 非被动鼠标锚点滚轮缩放与触摸板捏合适配（[canvas-wheel-zoom.ts](../../src/features/passive-tree/canvas-wheel-zoom.ts)）。
  - 屏幕空间防重叠标签引擎（[canvas-label-layout.ts](../../src/features/passive-tree/canvas-label-layout.ts)，支持聚焦/悬停模式及常驻避让模式）。
  - 单指拖动、双指捏合、双击设目标、悬停浮层卡片、集群批量高亮、全屏模式与 `1200×675` PNG 分享图导出（[build-card-exporter.ts](../../src/features/passive-tree/build-card-exporter.ts)）。
- **相对 Desktop V1.0 缺口**：无右下角 132×96 实时 `MiniMap`；未接通多方案同时叠加着色显隐；工具栏为上方横向按钮条而非右侧悬浮条；渲染容器并非 PixiJS（冲突 `C-01`）。

### 5.2 路线优化算法（`src/domain/passive-tree/` & `ADR-006`）

- **纯 TS 图模型**：`buildGraphIndex`（[graph.ts](../../src/domain/passive-tree/graph.ts)）+ Zod 校验（[schema.ts](../../src/domain/passive-tree/schema.ts)）。
- **已实现算法**（[pathfinding.ts](../../src/domain/passive-tree/pathfinding.ts)）：
  - `shortestPathBfs`（无权最少节点）
  - `shortestPathDijkstra`（二叉最小堆，非负加权最短路）
  - `solveSteinerApproxMst`（Kou–Markowsky–Berman MST 2-近似 + 非目标叶子剪枝）
  - `solveSteinerExact`（Dreyfus–Wagner 精确 DP 校验预言机，用于小图测试对比）
- **规划与对比**：`planPassiveRoute`（[planner.ts](../../src/domain/passive-tree/planner.ts)，含属性权重与点数预算约束）、`comparePassiveRoutes`（[compare.ts](../../src/domain/passive-tree/compare.ts)，含点数/共同/差异节点/属性收益对比）、`createPassiveTreeExportBundle` / `validatePassiveTreeExportBundle`（[export.ts](../../src/domain/passive-tree/export.ts)）。
- **相对 Desktop V1.0 缺口**：未单独实现 `A*`（`ALG-004`）；无市场造价/神圣石估算模型（`ANALYSIS-006..008`）。

---

## 6. 已有游戏数据、移动端适配、测试与部署配置

- **游戏数据（[data/manifest.json](../../data/manifest.json) `dataRevision: 3`, `status: "verified"`, `isSample: false`）**：
  - `data/passive-tree/poe2-1.0.0.json`（2,022,848 B）：PoE2 `1.0.0` 官方主树 **4,481 节点 / 5,181 边 / 1,430 弧线 / 12 职业起点**（来源：`grindinggear/poe2-skilltree-export` commit `73854d1d`）。
  - `data/ascendancies/poe2-1.0.0.json`（235,766 B）：**26 门官方升华（506 节点）**。
  - `data/classes/poe2-1.0.0.json`（31,585 B）：**12 职业**三维属性与升华入口。
  - `data/skills/poe2-1.0.0.json`（1,615,863 B）：**1,248 颗宝石**（587 主动 + 661 辅助，来自 PoB2 commit `3d6df1a6`）。
  - `data/items/poe2-1.0.0.json`（790,978 B）：**2,030 件装备**（1,595 底材 + 435 暗金，来自 PoB2）。
  - `data/passive-tree/sample-graph.json`（5,158 B）：显式 `isSample: true` 回归测试示例图。
  - `content/mechanics/*.md`：**13 篇已发布（`status: "published"`）** 机制百科 + **1 篇草稿**（`_draft-endgame-atlas.md`，严格不公开）。
- **移动端适配与 PWA**：
  - 7 格底部导航（`pb-[env(safe-area-inset-bottom)]`）、移动端抽屉筛选、Markdown 长表格卡片化切换（`ResponsiveMarkdownTable`）、单行横向滑动芯片栏、PWA `public/sw.js`（版本桶 `poe2-wiki-1.7.0-poe2-1.0.0-r7`）。
- **测试体系**：
  - **Vitest 单元测试**（[vitest.config.ts](../../vitest.config.ts)）：16 个测试文件（`tests/unit/*.test.ts`）。
  - **Playwright E2E 测试**（[playwright.config.ts](../../playwright.config.ts)）：15 个测试文件（`tests/e2e/*.spec.ts`），当前配置 5 个视口项目（`360×800`、`390×844`、`768×1024`、`1280×800`、`1440×900`）。
- **CI 与部署**：
  - [ci.yml](../../.github/workflows/ci.yml)：覆盖 `typecheck` → `lint` → `format:check` → `validate:data` → `validate:content` → `build:search-index` → `test` → `build` → `test:e2e`。
  - **Vercel 部署**：已配置 `https://poe2-wiki-six.vercel.app`（`Standard Protection`，见 [PRIVATE-DEPLOY-VERIFY.md](../../docs/development/PRIVATE-DEPLOY-VERIFY.md)）。
