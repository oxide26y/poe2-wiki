# PoE2 Wiki Web PC V1.0 — Sprint 04 阶段开发报告

> **归档规范**：按《POE2 Wiki · Antigravity 开发报告模板》编制，仅记录真实代码、测试与归档事实。  
> **Web 版对齐**：依据用户确认与 [ADR-007](../../docs/adr/ADR-007-desktop-v1-architecture-alignment.md) 决策 C，本项目按 **Next.js 响应式 Web 应用**（Web PC + Mobile Web 单代码库）推进；Sprint 04 通过 `/design-system/sprint-04` 连接真实仓储数据隔离验收，暂不覆盖现网 `/`（[src/app/page.tsx](../../src/app/page.tsx)）。

---

## 一、任务基本信息

- **Task ID**：`HOME-001` – `HOME-010`（共 **10** 项）
- **任务标题**：PoE2 Wiki Web PC V1.0 — Sprint 04 Web PC 首页组件与工作台组装
- **所属阶段**：Web PC S04
- **执行者**：Google Antigravity（Agent 05 Homepage）
- **执行日期**：2026-12-16
- **任务需求来源**：[DESIGN.md](../../DESIGN.md)、[ADR-007](../../docs/adr/ADR-007-desktop-v1-architecture-alignment.md)、[05-homepage.md](../../docs/agents/05-homepage.md) 与「02 任务数据库」
- **当前状态**：`待验收`（待人工验收；**严禁 Agent 直接标记 `已完成`**）

---

## 二、开发计划及完成情况

### 实际交付

1. **5 份图文分离暗黑奇幻 SVG 插画（`public/assets/home/*.svg`）**：
   - `season-portal-art.svg`（星界门廊与哥特柱廊）、`entry-skills-art.svg`（奥术技能宝石与电弧）、`entry-items-art.svg`（流金暗金头盔）、`entry-wiki-art.svg`（符文典籍）、`featured-sorceress-art.svg`（风暴编织者雷电立绘）。
   - 全量 SVG **零 `<text>` 节点**，严格保持美术层与 DOM 排版层分离。
2. **10 个首页组件（[src/design-system/home/index.ts](../../src/design-system/home/index.ts) & [src/design-system/index.ts](../../src/design-system/index.ts)）**：
   - `SeasonHeroBanner`（`HOME-001`）、`SeasonBadge`（`HOME-002`）、`SeasonQuickLinks`（`HOME-003`）：整合官方版本核实徽标、真实统计（4,481 节点 / 12 职业 / 26 升华 / 1,248 技能 / 2,030 装备）、4 项内联栏目直达与天赋树规划器 CTA。
   - `DatabaseEntryGrid`（`HOME-004`）、`DatabaseEntryCard`（`HOME-005`）：3 列图文入口（技能数据库 / 装备数据库 / 百科与职业全书），左侧 32% 分离插画 + 右侧实时计数徽章。
   - `FeaturedBuildBanner`（`HOME-006`）、`CharacterArtwork`（`HOME-007`）、`BuildTagGroup`（`HOME-008`）：展示 `Sorceress · Stormweaver` 官方升华与基石导览，严格标注 `构筑示例 · 官方升华路线`，不输出任何虚构交易行价格。
   - `SectionHeader`（`HOME-009`）、`WebHomepage`（`HOME-010`）：组合 `DesktopAppShell`（7 路由 + `<768px` 底部导航）与 `WorkspaceGrid` 四区工作台（热门基石直达 + `GameTabs` 可筛选已发布机制词条 + 官方数据核验摘要 `ResizablePanel` + 图鉴收藏夹 / `1024×768` Drawer）。
3. **真实数据预览路由与规范/测试资产**：
   - 新建 [/design-system/sprint-04](../../src/app/design-system/sprint-04/page.tsx)（Server Component 直连 `wiki-repository.ts` 实时数据），并在 [app-shell.tsx](../../src/components/layout/app-shell.tsx) 仅将 `/design-system/sprint-04` 加入前置直出保护（现网 `/` 与业务路由保持不变）。
   - 新建 14 段规范 [docs/design/HOME-COMPONENTS.md](../../docs/design/HOME-COMPONENTS.md)、单测 [design-system-home.test.ts](../../tests/unit/design-system-home.test.ts)（4 项）与 E2E [sprint-04-web-homepage.spec.ts](../../tests/e2e/sprint-04-web-homepage.spec.ts)（10 项）。

---

## 三、代码与测试证据

- **GitHub 仓库**：`oxide26y/poe2-wiki`
- **基线 Commit**：`9a45a13`（Sprint 03 已提交；Sprint 04 代码处于本地工作区待审核提交，未触碰用户未提交脚本与配置改动）
- **全量验证门禁结果**（最后一次代码修改后完整复测通过，详见 [S04-TEST-REPORT.md](S04-TEST-REPORT.md)）：
  - `pnpm lint`、`pnpm typecheck`、`pnpm format:check`、`pnpm validate:data`、`pnpm validate:content` 全部退出码 `0`
  - `pnpm test`：**20 个测试文件 / 81 项单测全通过**（`2.61s`）
  - `pnpm build`：Next.js `16.5.1`（Turbopack）**48 条路由构建成功**
  - `pnpm test:e2e`：5 视口 **230 项 E2E 全通过**（`2.9m`）
- **6 视口真实浏览器截图**：`2560×1440`、`1920×1080`、`1440×1024`（+ 整页）、`1280×800`、`1024×768`、`390×844` 全部 HTTP `200`、零报错、零横向溢出，已修复首轮发现的 `DatabaseEntryCard` 插画高度问题并复检确认。

---

## 四、风险、依赖和阻塞

- **无 Sprint 04 技术阻塞**：全部 10 项首页组件已通过真实数据渲染、SVG 图文分离、键盘/标签筛选、6 视口复检与 230 项 E2E 回归验收。
- **阶段门禁边界**：目前仅在 `/design-system/sprint-04` 独立预览，尚未切换现网首页 [src/app/page.tsx](../../src/app/page.tsx) 与全局 `AppShell`；待人工审核通过后，建议提交 Sprint 04 变更并启动 **Sprint 05（天赋树渲染 `TREE-*`、方案/算法 `PLAN-*/ALG-*/ANALYSIS-*` 与收藏系统 `FAV-*`）**，最终在 Sprint 05–06 统一完成现网首页与全局壳层切换评审。

---

## 五、交付与审核

- **Agent 建议状态**：`HOME-001` – `HOME-010`（共 10 项）→ **`待验收`**
- **提交人**：Google Antigravity
- **提交时间**：2026-12-16
- **人工审核人**：待项目负责人审核
- **Google Drive 归档链接**：[Sprint-04 归档目录](https://drive.google.com/drive/folders/16smLIQnpZCmaz2CdK3Ul5E2rN1V3js-G)
- **下一步（Sprint 05 建议）**：
  - 人工审核 Sprint 04 首页工作台视觉效果后，提交 Sprint 04 本地变更，并启动 **Sprint 05（Canvas 2D 天赋树增强、路线对比/预算边界与 `FavoritesPanel` 持久化）**。
