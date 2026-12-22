# PoE2 Wiki Web PC V1.0 — Sprint 05 天赋树渲染、路线规划与收藏系统回归测试报告

> **测试日期**：2026-12-23  
> **覆盖任务**：`TREE-001..012`（12）、`PLAN-001..012`（12）、`ALG-001..010`（10）、`ANALYSIS-001..008`（8）、`FAV-001..008`（8），共 **50** 项  
> **测试基线**：`main`（`2b6a85a` + Sprint 05 本地增量，全量门禁复测通过）  
> **Drive 归档**：[Sprint-05 归档目录](https://drive.google.com/drive/folders/1HK0StdPl0zERbrUjYMc5NvdoKE71FBwF)

---

## 1. 全量验证门禁结果（实测）

联合静态、数据、内容、单测与生产构建门禁链完整执行退出码 `0`（总耗时 `41s`）：

| 检查项                    | 实际执行命令            | 退出码 | 实测输出 / 耗时摘要                                                                                                                                 |
| :------------------------ | :---------------------- | -----: | :-------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ESLint 检查**           | `pnpm lint`             |    `0` | `eslint .` 零错误、零警告                                                                                                                           |
| **TypeScript 类型检查**   | `pnpm typecheck`        |    `0` | `tsc --noEmit` 零类型错误                                                                                                                           |
| **Prettier 格式校验**     | `pnpm format:check`     |    `0` | `All matched files use Prettier code style!`                                                                                                        |
| **结构化数据校验**        | `pnpm validate:data`    |    `0` | 7 份 JSON 与 manifest 校验全部 `[PASS]`（`nodes=4481`, `edges=5181`, `classStarts=12`, `ascendancies=26`, `classes=12`, `gems=1248`, `items=2030`） |
| **Wiki 内容校验**         | `pnpm validate:content` |    `0` | `[PASS] content/mechanics/: total=14, published=13, nonPublished=1, passiveTreeNodesVerified=4481`                                                  |
| **单元测试 (Vitest)**     | `pnpm test`             |    `0` | **24 个测试文件 / 101 项单测全部通过**（`2.66s`，含新增 Sprint 05 4 文件 20 项单测）                                                                |
| **生产构建**              | `pnpm build`            |    `0` | Next.js `16.5.1`（Turbopack）**49 条静态/SSG 页面与动态路由构建成功**（含 `/design-system/sprint-05`，搜索索引 `total=8290 / 7959.2 KB`）           |
| **E2E 测试 (Playwright)** | 全量 `tests/e2e/`       |    `0` | **5 视口共 240/240 项用例全部通过**（`1.4m`，含 `sprint-05-workbench.spec.ts` 10 项：5 视口 + `1024×768` Drawer 专项）                              |

> **E2E 端口与环境说明**：先按约定执行 `pnpm test:e2e`，因 Windows 本机 TCP 保留端口区间 `2910–3009` 拦截 `0.0.0.0:3000` 返回 `listen EACCES`；随后在不修改仓库内 `playwright.config.ts` 的前提下，通过独立临时配置（指向 `pnpm start --port 3105` 并启用 `serviceWorkers: "block"` 避免生产模式 PWA Service Worker `controllerchange` 在测试中途触发刷新）执行全部 `tests/e2e/`，实测 **240 / 240 全部通过**（耗时 `1.4m`）。

---

## 2. Sprint 05 新增单测与算法基准覆盖（20 项新增单测）

| 测试文件                                     | 通过数 | 覆盖范围与核心断言                                                                                                  |
| :------------------------------------------- | -----: | :------------------------------------------------------------------------------------------------------------------ |
| `tests/unit/passive-tree-astar.test.ts`      |  `4/4` | `ALG-004` A\* 最短路径与 Dijkstra/BFS 最优代价一致、边界条件、自定义权重及官方 4,481 节点图基准（`< 200ms`）        |
| `tests/unit/design-system-tree.test.ts`      |  `4/4` | `TREE-001..012` Canvas 2D 渲染组件、零 `pixi.js`、零旧硬编码色、`drawPassiveEdgePath` 复用、`MiniMap`（`132×96px`） |
| `tests/unit/design-system-planner.test.ts`   |  `5/5` | `PLAN-001..012` / `ANALYSIS-001..008` 方案 CRUD、`--ds-route-a..d`、异常 JSON 拒绝、持久化、路线对比与预算示例标识  |
| `tests/unit/design-system-favorites.test.ts` |  `7/7` | `FAV-001..008` Zod 校验存储、`poe2wiki.favorites.v1` 持久化、损坏 JSON / SSR 回退、面板与标签页渲染                 |

---

## 3. 交互与多视口 E2E 覆盖（`tests/e2e/sprint-05-workbench.spec.ts`）

在 `360×800`、`390×844`、`768×1024`、`1280×800`、`1440×900` 及专项 `1024×768` 视口全部实测通过（HTTP `200`，零页面/控制台报错，零横向溢出）：

- **官方 4,481 节点水合**：`/design-system/sprint-05` 首屏以示例图即时 SSR，随后通过 `/api/passive-tree/official` 无缝加载 4,481 节点 / 5,181 连线官方 PoE2 1.0.0 天赋树。
- **多路线规划与显隐**：新建方案、切换 `--ds-route-a..d` 画布可见勾选与 `RouteSidebar` 列表联动均验证通过。
- **Tab 切换与 ADR-007 预算边界**：`天赋树` → `路线对比`（`RouteComparisonTable` 真实调用 `comparePassiveRoutes` 显示「分配天赋点数」）→ `预算构建`（`BudgetOverview` 显式展示 `示例模板 · 非实时市价` 标识）全部通过。
- **收藏持久化与 `1024×768` Drawer**：添加收藏 → `page.reload()` 验证 `localStorage` 持久化 → 移除恢复空态；`1024×768` 下「收藏与构筑库」按钮正确打开与关闭 Drawer。

---

## 4. 六分辨率（7 张）真实浏览器截图与视觉复检（`/design-system/sprint-05`）

在 `pnpm start --port 3105` 上等待 `networkidle` 与 4,481 节点水合完成后采集全部 7 张截图，随后立即停止服务守护进程：

| 视口          |  HTTP | 横向溢出                | 报错数 | 截图证据                                                                                        |
| :------------ | ----: | :---------------------- | -----: | :---------------------------------------------------------------------------------------------- |
| `2560 × 1440` | `200` | `false` (`2560 / 2560`) |    `0` | [s05-2560x1440.png](screenshots/s05-2560x1440.png)                                              |
| `1920 × 1080` | `200` | `false` (`1920 / 1920`) |    `0` | [s05-1920x1080.png](screenshots/s05-1920x1080.png)                                              |
| `1440 × 1024` | `200` | `false` (`1440 / 1440`) |    `0` | [s05-1440x1024.png](screenshots/s05-1440x1024.png) · [整页](screenshots/s05-1440x1024-full.png) |
| `1280 × 800`  | `200` | `false` (`1280 / 1280`) |    `0` | [s05-1280x800.png](screenshots/s05-1280x800.png)                                                |
| `1024 × 768`  | `200` | `false` (`1024 / 1024`) |    `0` | [s05-1024x768.png](screenshots/s05-1024x768.png)                                                |
| `390 × 844`   | `200` | `false` (`390 / 390`)   |    `0` | [s05-390x844.png](screenshots/s05-390x844.png)                                                  |

### 视觉复检结论（实查 `2560×1440`、`1440×1024`、`1024×768`、`390×844`）

- **通过项**：官方 4,481 节点 / 5,181 连线 Canvas 2D 天赋树清晰显影，青/紫多路线叠加路径、右侧 `CanvasToolbar`、右下 `MiniMap`（`132×96px`）、左栏 `RouteSidebar`、右栏「路线属性与 A\* 诊断」（实测 `步数 5 · 扩展 19 · 3.9–4.2 ms`）与 `FavoritesPanel` 均对比度良好；`1024×768` 正确收起收藏夹为 Drawer 按钮，`390×844` 垂直流式排版与 7 格底部导航零溢出。
- **非阻塞 Sprint 06 体验优化建议**：在 `1440×1024` 四栏紧凑宽度下，右侧收藏栏第 3 个标签「天赋方案」右缘略有截断，画布左下角图例胶囊紧邻 `MiniMap` 左缘，建议在 Sprint 06 全局联调时微调侧栏宽度与图例 `max-width`。
