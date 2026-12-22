# PoE2 Wiki Web PC V1.0 — Sprint 07 独立质量验收测试报告（S07-QA-REPORT）

> **测试角色**：Agent 07（`qa-auditor` 独立 QA 审计员）  
> **测试基线**：Git Commit `fbbeae7`（Sprint 06 完整基线，零业务源码修改）  
> **执行日期**：2026-12-23  
> **归档目录**：[Google Drive Sprint-07](https://drive.google.com/drive/folders/1LKyjli8BoDbTqPNiujQ5WQr2m8msjVeF)

---

## 一、自动化门禁执行清单

| 编号     | 门禁命令                                                      | 退出码 | 耗时 / 规模                                                                             | 结论 |
| -------- | ------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------- | ---- |
| `QA-001` | `pnpm typecheck`                                              | `0`    | `tsc --noEmit` 零报错                                                                   | PASS |
| `QA-002` | `pnpm lint`                                                   | `0`    | `eslint .` 零 Error / Warning                                                           | PASS |
| `QA-003` | `pnpm test`                                                   | `0`    | **25 files / 104 tests passed**（`2.24s`）                                              | PASS |
| `QA-004` | `pnpm exec vitest run tests/unit/design-system-*.test.ts`     | `0`    | **8 files / 34 tests passed**（`755ms`）                                                | PASS |
| `QA-005` | Playwright 全量 E2E（端口 `3107`，`serviceWorkers: "block"`） | `0`    | **300 / 300 passed**（`1.7m`）                                                          | PASS |
| `QA-006` | `pnpm build-storybook`                                        | `0`    | Storybook `11.1.0` / Vite `8.4.2`（`1.49s`，4 suites / 6 stories）                      | PASS |
| `QA-007` | `pnpm build`                                                  | `0`    | Next.js `16.5.1`（61 static/SSG + 4 dynamic routes，search index `8290` / `7959.2 KB`） | PASS |
| `QA-014` | `pnpm validate:data && pnpm validate:content`                 | `0`    | 7 份数据文件全绿；`content/mechanics/` 14 篇（13 已发布 / 1 草稿）                      | PASS |

---

## 二、多分辨率截图与视觉回归记录（QA-009 / QA-010）

在生产模式服务器（`pnpm start --port 3107`，采集后立即终止守护进程）上完成 6 视口全页截图采集，并逐张通过 `read_file` 完成视觉审查：

| 截图文件                      | 路由                       | 视口        | HTTP  | 横向溢出              | 页面/控制台报错 | 视觉审查要点                                                                                                                 |
| ----------------------------- | -------------------------- | ----------- | ----- | --------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `s07-workbench-2560x1440.png` | `/design-system/sprint-05` | `2560×1440` | `200` | `false` (`2560/2560`) | `0 / 0`         | 四区工作台宽屏展开均衡，Canvas 2D 居中清晰，图例与 `MiniMap` 间距充足                                                        |
| `s07-workbench-1440x1024.png` | `/design-system/sprint-05` | `1440×1024` | `200` | `false` (`1440/1440`) | `0 / 0`         | **S05 微调复核通过**：右侧 `264px` 收藏栏 `BD (0)/装备 (0)/天赋方案 (0)` 无右缘截断；画布左下角图例与右下角 `MiniMap` 无重叠 |
| `s07-workbench-1024x768.png`  | `/design-system/sprint-05` | `1024×768`  | `200` | `false` (`1024/1024`) | `0 / 0`         | 紧凑桌面三栏 + 右上角 `收藏与构筑库` Drawer 入口清晰，画布交互区无遮挡                                                       |
| `s07-workbench-390x844.png`   | `/design-system/sprint-05` | `390×844`   | `200` | `false` (`390/390`)   | `0 / 0`         | 移动端纵向流式堆叠，零横向溢出，画布/图例/`MiniMap`/A* 诊断卡片排版完整                                                      |
| `s07-showcase-1920x1080.png`  | `/design-system`           | `1920×1080` | `200` | `false` (`1920/1920`) | `0 / 0`         | 顶栏显示 `◆ 12 展示路由`，4 项 KPI 与 11 张 Showcase 导航卡片对齐规整                                                        |
| `s07-showcase-1280x800.png`   | `/design-system`           | `1280×800`  | `200` | `false` (`1280/1280`) | `0 / 0`         | 三列卡片网格、三大原则与 Sprint 01–05 归档栏无截断与溢出                                                                     |

---

## 三、性能基准实测记录（QA-013）

### 1. 官方 4,481 节点 A* 路径求解

- **单元测试**（`tests/unit/passive-tree-astar.test.ts`）：4 / 4 全部通过（套件总耗时 `333ms`，4,481 节点官方主树 A* 与 Dijkstra 最优代价一致性用例耗时 `316ms`）。
- **工作台实机诊断**（`/design-system/sprint-05`，4,481 节点 / 5,181 连线）：A* 最短路径诊断实时耗时 **`3.7–4.5 ms`**（步数 `5` · 扩展 `19` 节点）。

### 2. Canvas 2D vs SVG DOM 渲染压测（`t01-render-benchmark.spec.ts`，1,600 节点 × 60 帧）

| 视口项目       | Canvas 2D FPS  | Canvas 2D 平均帧时 | Canvas 2D DOM 节点 | SVG DOM FPS | SVG DOM 平均帧时 | SVG DOM 节点 | 堆内存    |
| -------------- | -------------- | ------------------ | ------------------ | ----------- | ---------------- | ------------ | --------- |
| `desktop-1440` | **`60.4 fps`** | `16.57 ms`         | `1`                | `31.9 fps`  | `31.37 ms`       | `4,091`      | `10.7 MB` |
| `desktop-1280` | **`60.3 fps`** | `16.59 ms`         | `1`                | `31.0 fps`  | `32.29 ms`       | `4,091`      | `10.7 MB` |
| `tablet-768`   | **`60.2 fps`** | `16.61 ms`         | `1`                | `30.6 fps`  | `32.72 ms`       | `4,091`      | `10.7 MB` |
| `mobile-390`   | **`60.2 fps`** | `16.62 ms`         | `1`                | `29.9 fps`  | `33.44 ms`       | `4,091`      | `10.7 MB` |
| `mobile-360`   | **`60.2 fps`** | `16.60 ms`         | `1`                | `31.7 fps`  | `31.55 ms`       | `4,091`      | `10.7 MB` |

---

## 四、交互、无障碍、真实性与规范审计（QA-008 / 011 / 012 / 014 / 015 / 016 / 017）

- **交互闭环（`QA-008`）**：全量 300 项 E2E 完整验证全局搜索、`GameTabs`、`Select`、`Dialog`、`Drawer`、多路线方案 CRUD/对比及收藏夹 `localStorage` 持久化。
- **键盘与焦点（`QA-011`）**：实机 `Tab` 键首个焦点命中 `<a href="#main-content">跳到主内容</a>`；`role="separator"` 左右键、`GameTabs`/`Select` 键盘、`Dialog`/`Drawer` `Escape` 均由单元与 E2E 测试覆盖并通过。
- **对比度（`QA-012`）**：`src/design-system/tokens/colors.css` 12 组组合对比度范围为 `8.01:1`–`15.17:1`，全量通过 WCAG AA / AAA。
- **数据真实性（`QA-014`）**：`src/design-system/planner/budget-overview.tsx` 显式保留 `"示例模板 · 非实时市价"` 声明；未发布草稿文章在 `wiki-and-search.spec.ts` 中实测返回 HTTP `404`。
- **组件复用与 Token 洁净度（`QA-015` / `QA-016`）**：12 条 `/design-system/*` 展示路由 100% 复用 `@/design-system`；`src/design-system/**`（90 文件）零旧 Vaal Codex 硬编码色值（`#111112|#1e1e24|#d3bc8e`）。
- **缺陷清零（`QA-017`）**：本次独立验收未发现任何 P0 / P1 缺陷（Open P0 = `0`，Open P1 = `0`）。
