# PoE2 Wiki Web PC V1.0 — Sprint 03 工程与多视口回归测试报告

> **测试日期**：2026-12-15  
> **覆盖任务**：`LAYOUT-001` – `LAYOUT-010`（10 个 Web PC 布局壳层与工作台网格组件）  
> **测试基线**：`main`（`d40b81e` + Sprint 03 本地增量，最后一次代码编辑后全量复测通过）

---

## 1. 全量验证门禁结果（最终代码修改后实测）

联合门禁链（`pnpm lint && pnpm typecheck && pnpm format:check && pnpm validate:data && pnpm validate:content && pnpm test && pnpm build && pnpm test:e2e`）完整执行退出码 `0`（总耗时 `3m36s`）：

| 检查项                    | 实际执行命令            | 退出码 | 实测输出 / 耗时摘要                                                                                                     |
| :------------------------ | :---------------------- | -----: | :---------------------------------------------------------------------------------------------------------------------- |
| **ESLint 检查**           | `pnpm lint`             |    `0` | `eslint .` 零错误、零警告                                                                                               |
| **TypeScript 类型检查**   | `pnpm typecheck`        |    `0` | `tsc --noEmit` 零类型错误                                                                                               |
| **Prettier 格式校验**     | `pnpm format:check`     |    `0` | `All matched files use Prettier code style!`                                                                            |
| **结构化数据校验**        | `pnpm validate:data`    |    `0` | 7 份 JSON 与 manifest 校验全部 `[PASS]`（`nodes=4481`, `gems=1248`, `items=2030`, `classes=12`, `ascendancies=26`）     |
| **Wiki 内容校验**         | `pnpm validate:content` |    `0` | `[PASS] content/mechanics/: total=14, published=13, nonPublished=1, passiveTreeNodesVerified=4481`                      |
| **单元测试 (Vitest)**     | `pnpm test`             |    `0` | **19 个测试文件 / 77 项单测全部通过**（`2.52s`，含新增 `design-system-layout.test.ts` 4 项）                            |
| **生产构建**              | `pnpm build`            |    `0` | Next.js `16.5.1`（Turbopack）**47 条静态/SSG 页面与动态路由构建成功**（含 `/design-system/sprint-03`）                  |
| **E2E 测试 (Playwright)** | `pnpm test:e2e`         |    `0` | **5 视口共 220 项用例全部通过**（`2.9m`，含 `sprint-03-web-layout.spec.ts` 10 项：5 视口常规 + `1024×768` Drawer 专项） |

---

## 2. 交互与多视口 E2E 实测覆盖（`tests/e2e/sprint-03-web-layout.spec.ts`）

在 `360×800`、`390×844`、`768×1024`、`1280×800`、`1440×900` 及专项 `1024×768` 视口全部实测通过（HTTP `200`，零页面/控制台报错，零横向溢出）：

- **LAYOUT-001 – LAYOUT-010**：全部 10 个测试标识（`layout-001`..`layout-010`）可见且无水平溢出（`scrollWidth <= innerWidth`）。
- **7 路由导航一致性（`ADR-007 C-03`）**：
  - `>= 768px`：左侧 `DesktopSidebar`（`主导航路由`）展示完整 7 个真实 Web 路由（`/`、`/search`、`/mechanics`、`/classes`、`/skills`、`/items`、`/passive-tree`），点击「收起侧边导航 / 展开侧边导航」正确在 `144px` 与 `64px` 间切换；移动端底部导航保持隐藏。
  - `< 768px`：自动隐藏 PC 侧栏并渲染 7 格固定底部导航（`移动端底部导航`）。
- **`GlobalSearch`（`LAYOUT-006`）**：在顶栏搜索框输入 `Monk` 并按 `Enter`，Telemetry 栏实时回显 `/search?q=Monk`。
- **`ResizablePanel`（`LAYOUT-009`）**：`>= 1024px` 聚焦 `role="separator"` 后按 `ArrowLeft`，分析面板宽度由 `248px` 精确递增至 `260px`。
- **`WorkspaceGrid` 收藏 Drawer（`LAYOUT-008`）**：在 `1024×768` 视口下收藏列自动收起为「收藏与构筑库」触发按钮，点击打开抽屉并以 `Escape` 关闭。

---

## 3. 六分辨率真实浏览器截图验收与视觉复检（`/design-system/sprint-03`）

### 3.1 初次截图发现并修复的视觉问题

- **问题现象**：首轮截图检查发现，因根布局 `src/components/layout/app-shell.tsx`（`max-w-7xl` = 1280px + `w-56` 侧栏）嵌套包裹 `/design-system/sprint-03`，且 `DesktopHeader` / `WorkspaceGrid` 仅依赖全局视口断点，导致 `2560×1440` / `1440×1024` 下中央画布被压窄、`1024×768` 顶栏提示换行、`390×844` 搜索框输入区空间过窄。
- **修复措施**：仅为 `/design-system/sprint-03` 独立预览路由在 `AppShell` 入口旁路旧壳层（保留全部 7 个现网生产路由与 Sprint 01/02 页面完全不变），并将 `DesktopHeader` 与 `WorkspaceGrid` / `ResizablePanel` 升级为 `@container` 容器查询断点。

### 3.2 修复后全量重跑与 6 视口复检截图结果

| 视口          |  HTTP | 横向溢出                | 报错数 | 截图证据                                                                                        |
| :------------ | ----: | :---------------------- | -----: | :---------------------------------------------------------------------------------------------- |
| `2560 × 1440` | `200` | `false` (`2560 / 2560`) |    `0` | [s03-2560x1440.png](screenshots/s03-2560x1440.png)                                              |
| `1920 × 1080` | `200` | `false` (`1920 / 1920`) |    `0` | [s03-1920x1080.png](screenshots/s03-1920x1080.png)                                              |
| `1440 × 1024` | `200` | `false` (`1440 / 1440`) |    `0` | [s03-1440x1024.png](screenshots/s03-1440x1024.png) · [整页](screenshots/s03-1440x1024-full.png) |
| `1280 × 800`  | `200` | `false` (`1280 / 1280`) |    `0` | [s03-1280x800.png](screenshots/s03-1280x800.png)                                                |
| `1024 × 768`  | `200` | `false` (`1024 / 1024`) |    `0` | [s03-1024x768.png](screenshots/s03-1024x768.png)                                                |
| `390 × 844`   | `200` | `false` (`390 / 390`)   |    `0` | [s03-390x844.png](screenshots/s03-390x844.png)                                                  |

> 复检确认：`2560×1440`、`1920×1080`、`1440×1024`、`1280×800` 均清晰并排呈现 4 区工作台与宽阔中央画布；`1024×768` 自动折叠收藏栏为 Drawer 按钮；`390×844` 搜索栏与 7 格底部导航清晰无裁切、无重叠、无横向溢出。
