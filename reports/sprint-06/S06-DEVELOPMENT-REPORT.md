# PoE2 Wiki Web PC V1.0 — Sprint 06 阶段开发报告

> **归档规范**：按《POE2 Wiki · Antigravity 开发报告模板》编制，仅记录真实代码、测试与归档事实。  
> **架构对齐**：严格遵循 [DESIGN.md](../../DESIGN.md) 与 [ADR-007](../../docs/adr/ADR-007-desktop-v1-architecture-alignment.md)（决策 C：单一 Next.js 代码库 Web First + 响应式；冲突项 C-06 已通过 Storybook `11.1.0` + `@storybook/nextjs-vite` 实测落地闭环）。

---

## 一、任务基本信息

- **Task ID**：`INIT-006`（配置 Storybook，解除 S00 阻塞）+ `SHOW-001..013`（设计系统展示站、Storybook 套件与八组 UI Kit 索引），共 **14** 项
- **任务标题**：PoE2 Wiki Web PC V1.0 — Sprint 06 设计系统展示站、Storybook 11 集成与 Sprint 05 视觉微调
- **所属阶段**：Web PC S06（并闭环 Web PC S00 `INIT-006`）
- **执行者**：Google Antigravity（Swarm 协同开发 + 独立验证归档）
- **执行日期**：2026-12-23
- **任务需求来源**：[DESIGN.md](../../DESIGN.md)、[CONFLICT-REPORT.md](../../docs/design/CONFLICT-REPORT.md)（C-06）、[ADR-007](../../docs/adr/ADR-007-desktop-v1-architecture-alignment.md) 与「02 任务数据库」
- **当前状态**：`待验收`（待人工终审；**严禁 Agent 直接标记 `已完成`**）

---

## 二、开发计划及完成情况

### 实际交付

1. **展示站壳层与核心 8 条展示路由（`SHOW-001..007`、`SHOW-013`）**：
   - 新增 [src/design-system/showcase/showcase-shell.tsx](../../src/design-system/showcase/showcase-shell.tsx) 统一承载 12 条 `/design-system/*` 展示路由导航与暗黑暗金顶栏。
   - 新增 `/design-system`（`SHOW-001` 总览）、`/design-system/tokens`（`SHOW-002`）、`/design-system/decorations`（`SHOW-003`）、`/design-system/buttons`（`SHOW-004`）、`/design-system/forms`（`SHOW-005`）、`/design-system/navigation`（`SHOW-006`）、`/design-system/panels`（`SHOW-007`）、`/design-system/ui-kit`（`SHOW-013` 八大 UI Kit 分组总索引）。
   - 全部复用真实 `@/design-system` 导出组件与 `--ds-*` 变量，零旧色值硬编码。
2. **业务特性 4 条展示路由与 Sprint 05 体验微调（`SHOW-008..011`）**：
   - 新增 `/design-system/home`（`SHOW-008`，接入 `src/services/wiki-repository.ts` 真实统计与文章）、`/design-system/passive-tree`（`SHOW-009`，`TreeCanvasStage` + `CanvasToolbar` + `MiniMap` + `findShortestPathAStar` 实时诊断与官方 4,481 节点切换）、`/design-system/workspace`（`SHOW-010`，`WorkspaceGrid` + 多路线对比 + ADR-007 `示例模板 · 非实时市价` 预算模块）、`/design-system/favorites`（`SHOW-011`，`264px` 窄栏收藏夹与三标签项）。
   - 完成 Sprint 05 非阻塞体验修复：优化 [favorites-tabs.tsx](../../src/design-system/favorites/favorites-tabs.tsx) 在 `264px` 窄栏下的间距与 `flex-auto` 排版消除右缘截断；优化 [tree-canvas-stage.tsx](../../src/design-system/tree/tree-canvas-stage.tsx) 底部图例 `max-w-[calc(100%-172px)]` 与 `MiniMap` 保持清晰间距。
3. **Storybook 11 工程配置与 4 套件 Stories（`INIT-006`、`SHOW-012`）**：
   - 引入 `storybook@^11.1.0`、`@storybook/nextjs-vite@^11.1.0`、`vite@^8.4.2`，新增 `storybook` 与 `build-storybook`（输出 `.next/storybook-static`）脚本，零 peer 依赖警告。
   - 新增 [.storybook/main.ts](../../.storybook/main.ts)、[.storybook/preview.tsx](../../.storybook/preview.tsx)（加载 `globals.css` 并包裹 `.ds-theme`）及 `src/design-system/stories/` 下 4 份套件共 6 条 Stories（`foundations`、`components`、`home-layout`、`workbench`）。
4. **壳层路由隔离与自动化测试**：
   - 扩展 [app-shell.tsx](../../src/components/layout/app-shell.tsx) 的 `STANDALONE_DESIGN_SYSTEM_RE` 覆盖全部 Sprint 06 展示路由，保持 Sprint 01/02 与 7 条现网生产路由原样不受影响。
   - 新增 [tests/unit/design-system-showcase.test.ts](../../tests/unit/design-system-showcase.test.ts)（3 项单测）与 [tests/e2e/sprint-06-showcase.spec.ts](../../tests/e2e/sprint-06-showcase.spec.ts)（12 路由 × 5 视口 = 60 项 E2E）。

---

## 三、代码与测试证据

- **GitHub 仓库**：`oxide26y/poe2-wiki`
- **基线 Commit**：`e151a4c`（Sprint 06 变更处于本地工作区待人工审核后提交，未触碰 `.gitignore`、`.prettierignore`、`eslint.config.mjs`、`next-env.d.ts`、`scripts/crawler/`、`playwright.config.ts` 等受保护文件）
- **全量验证门禁结果**（详见 [S06-TEST-REPORT.md](S06-TEST-REPORT.md)）：
  - `pnpm lint`、`pnpm typecheck`、`pnpm format:check`、`pnpm validate:data`、`pnpm validate:content` 全部退出码 `0`
  - `pnpm test`：**25 个测试文件 / 104 项单测全通过**（`2.24s`）
  - `pnpm build`：Next.js `16.5.1`（Turbopack）**61 条静态/SSG 页面与 4 条动态路由构建成功**
  - `pnpm build-storybook`：Storybook `11.1.0`（`@storybook/nextjs-vite` / Vite `8.4.2`）构建成功输出至 `.next/storybook-static`（`1.56s`，4 套件 / 6 条 Stories）
  - Playwright 全量 E2E（端口 `3106`，`serviceWorkers: "block"`）：**300 / 300 项 E2E 全通过**（`1.6m`）；总览徽章修复后 `sprint-06-showcase.spec.ts` 复测 **60 / 60 全通过**（`21.9s`）
- **5 张多视口真实浏览器截图**：`/design-system`（`1440×1024`、`390×844`）与 `/design-system/ui-kit`（`2560×1440`、`1440×1024`、`1024×768`）全部 HTTP `200`、零报错、零横向溢出。

---

## 四、风险、依赖和阻塞

- **无阻塞项**：原 S00 阻塞任务 `INIT-006`（C-06）已通过 Storybook 11.1.0 + `@storybook/nextjs-vite` 实测验证并构建通过，14 项任务全部通过全量门禁与视觉复检。
- **阶段门禁边界**：所有设计系统展示路由与 Storybook 均独立隔离于 `/design-system/*` 与 `.next/storybook-static`，不改变现网 7 条生产路由结构；`pnpm-workspace.yaml` 与 `.storybook/storybook.lock` 随 Storybook 安装更新，建议随 Sprint 06 变更一并审核提交。

---

## 五、交付与审核

- **Agent 建议状态**：`INIT-006` 与 `SHOW-001..013`（共 14 项）→ **`待验收`**
- **提交人**：Google Antigravity
- **提交时间**：2026-12-23
- **人工审核人**：待项目负责人审核
- **Google Drive 归档链接**：[Sprint-06 归档目录](https://drive.google.com/drive/folders/1Ciy9sVAV8e3i7SWe7dPvAHhsS3YznCsZ)
- **下一步建议**：
  - 人工审阅 Sprint 06 展示站截图、Storybook 静态构建与本地工作区变更后统一提交；随后按计划推进 Sprint 07 生产路由集成与终审收口。
