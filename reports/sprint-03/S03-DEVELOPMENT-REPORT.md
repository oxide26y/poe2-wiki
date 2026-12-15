# PoE2 Wiki Web PC V1.0 — Sprint 03 阶段开发报告

> **归档规范**：按《POE2 Wiki · Antigravity 开发报告模板》编制，仅记录真实代码、测试与归档事实。  
> **Web 版对齐**：依据用户确认与 [ADR-007](../../docs/adr/ADR-007-desktop-v1-architecture-alignment.md) 决策 C，本项目按 **Next.js 响应式 Web 应用**（Web PC + Mobile Web 单代码库，不开发桌面客户端 / Electron）推进。

---

## 一、任务基本信息

- **Task ID**：`LAYOUT-001` – `LAYOUT-010`（共 **10** 项）
- **任务标题**：PoE2 Wiki Web PC V1.0 — Sprint 03 Web PC 布局壳层与工作台网格建设
- **所属阶段**：Web PC S03
- **执行者**：Google Antigravity（Agent 04 Desktop Layout）
- **执行日期**：2026-12-15
- **任务需求来源**：[DESIGN.md](../../DESIGN.md)、[ADR-007](../../docs/adr/ADR-007-desktop-v1-architecture-alignment.md)、[CONFLICT-REPORT.md](../../docs/design/CONFLICT-REPORT.md) 与「02 任务数据库」
- **当前状态**：`待验收`（待人工验收；**严禁 Agent 直接标记 `已完成`**）

---

## 二、开发计划及完成情况

### 实际交付

1. **治理与 Web 版对齐记录**：
   - 更新 [ADR-007](../../docs/adr/ADR-007-desktop-v1-architecture-alignment.md) 决策 C 与 [CONFLICT-REPORT.md](../../docs/design/CONFLICT-REPORT.md)（`C-03`），明确保留全部 **7 个真实 Web 路由**（`/`、`/search`、`/mechanics`、`/classes`、`/skills`、`/items`、`/passive-tree`）及 `<768px` 移动端底部导航，并在 `/design-system/sprint-03` 完成隔离预览验证后再推进 Sprint 04 首页与现网壳层切换。
2. **10 个 Web PC 布局组件（[src/design-system/layout/](../../src/design-system/layout/index.ts)）**：
   - `DesktopAppShell`（`LAYOUT-001`）：响应式全站 Web 外壳（Skip Link + 左侧栏 + 顶栏 + 主舞台 + 页脚 + `<768px` 7 路由底部导航），支持 `contained` 与全屏模式。
   - `DesktopSidebar`（`LAYOUT-002`）、`SidebarNavItem`（`LAYOUT-003`）、`BrandLogo`（`LAYOUT-004`）：`144px` 展开 / `64px` 紧凑可切换侧栏，`WEB_NAV_ITEMS`（`nav-items.ts`）统一维护 7 路由，`AstralEmblem` 徽章锁排。
   - `DesktopHeader`（`LAYOUT-005`）、`GlobalSearch`（`LAYOUT-006`）：`112px` 哥特星空顶栏（`GothicBackground` + `ArtworkOverlay`），基于 `@container` 容器断点，封装 `SearchInput`（`/search?q=` 或受控 `onSearch`）。
   - `DesktopMain`（`LAYOUT-007`）、`DesktopFooter`（`LAYOUT-010`）：弹性主舞台（最高支持 `2560px+`）与 GGG 非官方粉丝站声明页脚。
   - `WorkspaceGrid`（`LAYOUT-008`）、`ResizablePanel`（`LAYOUT-009`）：基于 `@container` 的四区工作台网格（路线栏 `196–220px` + 流体中央画布 + 键盘/拖拽可调 `analysisPanel` + `>=1060px` 内联收藏栏 / `<1060px` 自动折叠为 `Drawer`）。
   - 更新统一导出入口 [src/design-system/index.ts](../../src/design-system/index.ts)。
3. **隔离预览路由与作用域保护**：
   - 新建 [/design-system/sprint-03](../../src/app/design-system/sprint-03/page.tsx)（[sprint-03-showcase.tsx](../../src/app/design-system/sprint-03/sprint-03-showcase.tsx)）。
   - 在 [src/components/layout/app-shell.tsx](../../src/components/layout/app-shell.tsx) 增加仅匹配 `/design-system/sprint-03` 的前置直出判断，避免旧壳层 `max-w-7xl` 与双侧栏嵌套干扰预览；**全部现网业务路由与 Sprint 01/02 页面保持原样未修改**。
4. **布局规范与自动化测试**：
   - 新建 [docs/design/DESKTOP-LAYOUT.md](../../docs/design/DESKTOP-LAYOUT.md) 覆盖全部 `LAYOUT-001`–`LAYOUT-010`。
   - 新建单测 [design-system-layout.test.ts](../../tests/unit/design-system-layout.test.ts)（4 项）与 E2E 用例 [sprint-03-web-layout.spec.ts](../../tests/e2e/sprint-03-web-layout.spec.ts)（5 视口 + `1024×768` Drawer 专项共 10 项）。

---

## 三、代码与测试证据

- **GitHub 仓库**：`oxide26y/poe2-wiki`
- **基线 Commit**：`d40b81e`（Sprint 02 已提交；Sprint 03 代码处于本地工作区待审核提交，未触碰用户未提交脚本与配置改动）
- **全量验证门禁结果**（最后一次代码修改后完整复测通过，详见 [S03-TEST-REPORT.md](S03-TEST-REPORT.md)）：
  - `pnpm lint`、`pnpm typecheck`、`pnpm format:check`、`pnpm validate:data`、`pnpm validate:content` 全部退出码 `0`
  - `pnpm test`：**19 个测试文件 / 77 项单测全通过**（`2.52s`）
  - `pnpm build`：Next.js `16.5.1`（Turbopack）**47 条路由构建成功**
  - `pnpm test:e2e`：5 视口 **220 项 E2E 全通过**（`2.9m`）
- **6 视口真实浏览器截图**：`2560×1440`、`1920×1080`、`1440×1024`（+ 整页）、`1280×800`、`1024×768`、`390×844` 全部 HTTP `200`、零报错、零横向溢出，已完成视觉复检确认。

---

## 四、风险、依赖和阻塞

- **无 Sprint 03 技术阻塞**：全部 10 项布局组件已通过多视口布局、容器响应式、键盘分隔条调整、Drawer 降级及 6 视口截图复检。
- **阶段门禁边界**：目前仅在 `/design-system/sprint-03` 隔离预览，尚未将现网 `AppShell` 或 `src/app/page.tsx` 切换为新壳层；待 Sprint 03 人工验收通过后，再在 Sprint 04（`HOME-001..010`）推进首页工作台重构与渐进切换。

---

## 五、交付与审核

- **Agent 建议状态**：`LAYOUT-001` – `LAYOUT-010`（共 10 项）→ **`待验收`**
- **提交人**：Google Antigravity
- **提交时间**：2026-12-15
- **人工审核人**：待项目负责人审核
- **Google Drive 归档链接**：[Sprint-03 归档目录](https://drive.google.com/drive/folders/17iIJOZTi6MBTOvhm8EPT1O7i5SAlA8a-)
- **下一步（Sprint 04 建议）**：
  - 人工审核 Sprint 03 布局壳层与 6 视口视觉效果后，提交 Sprint 03 本地变更，并启动 **Sprint 04（首页工作台 `HOME-001..010` + 现网 `AppShell` 对齐评估）**。
