# PoE2 Wiki Web PC V1.0 — Sprint 06 设计系统展示站、Storybook 与全量回归测试报告

> **测试日期**：2026-12-23  
> **覆盖任务**：`INIT-006`（配置 Storybook）+ `SHOW-001..013`（12 条 `/design-system/*` 展示路由与 Storybook 套件），共 **14** 项  
> **测试基线**：`main`（`e151a4c` + Sprint 06 本地增量，全量门禁复测通过）  
> **Drive 归档**：[Sprint-06 归档目录](https://drive.google.com/drive/folders/1Ciy9sVAV8e3i7SWe7dPvAHhsS3YznCsZ)

---

## 1. 全量验证门禁结果（实测）

联合静态检查、结构化数据、Wiki 内容、单元测试、Next.js 生产构建与 Storybook 静态构建门禁链完整执行退出码 `0`（总耗时 `38s`）：

| 检查项                    | 实际执行命令            | 退出码 | 实测输出 / 耗时摘要                                                                                                                                       |
| :------------------------ | :---------------------- | -----: | :-------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ESLint 检查**           | `pnpm lint`             |    `0` | `eslint .` 零错误、零警告                                                                                                                                 |
| **TypeScript 类型检查**   | `pnpm typecheck`        |    `0` | `tsc --noEmit` 零类型错误                                                                                                                                 |
| **Prettier 格式校验**     | `pnpm format:check`     |    `0` | `All matched files use Prettier code style!`                                                                                                              |
| **结构化数据校验**        | `pnpm validate:data`    |    `0` | 7 份 JSON 与 manifest 校验全部 `[PASS]`（`nodes=4481`, `edges=5181`, `classStarts=12`, `ascendancies=26`, `classes=12`, `gems=1248`, `items=2030`）       |
| **Wiki 内容校验**         | `pnpm validate:content` |    `0` | `[PASS] content/mechanics/: total=14, published=13, nonPublished=1, passiveTreeNodesVerified=4481`                                                        |
| **单元测试 (Vitest)**     | `pnpm test`             |    `0` | **25 个测试文件 / 104 项单测全部通过**（`2.24s`，含新增 `tests/unit/design-system-showcase.test.ts` 3 项）                                                |
| **Next.js 生产构建**      | `pnpm build`            |    `0` | Next.js `16.5.1`（Turbopack）**61 条静态/SSG 页面与 4 条动态路由构建成功**（含全部 12 条 `/design-system/*` 展示路由，搜索索引 `total=8290 / 7959.2 KB`） |
| **Storybook 静态构建**    | `pnpm build-storybook`  |    `0` | Storybook `11.1.0` + `@storybook/nextjs-vite` + Vite `8.4.2` 构建成功输出至 `.next/storybook-static`（`1.56s`，索引 4 套件 / 6 条 Stories）               |
| **E2E 测试 (Playwright)** | 全量 `tests/e2e/`       |    `0` | **5 视口共 300/300 项用例全部通过**（`1.6m`，含 `sprint-06-showcase.spec.ts` 60 项；修复总览徽章后专项复测 `60/60` 通过，`21.9s`）                        |

> **E2E 端口与环境说明**：因 Windows 本机 TCP 保留端口区间 `2910–3009` 拦截 `0.0.0.0:3000` 返回 `listen EACCES`，在不修改仓库内 `playwright.config.ts` 的前提下，通过独立临时配置（指向 `pnpm start --port 3106` 并启用 `serviceWorkers: "block"`）执行全部 `tests/e2e/`，实测 **300 / 300 全部通过**（耗时 `1.6m`）。

---

## 2. Sprint 06 新增单测与 E2E 覆盖

| 测试文件                                    |  通过数 | 覆盖范围与核心断言                                                                                                                                                |
| :------------------------------------------ | ------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/unit/design-system-showcase.test.ts` |   `3/3` | `ShowcaseShell` 导航覆盖全套 12 条展示路由、`@/design-system` 真实导入、`show-001..011`/`show-013` testid、零旧色值（`#111112                                     | #1e1e24 | #d3bc8e`）、`AppShell` 边界 |
| `tests/e2e/sprint-06-showcase.spec.ts`      | `60/60` | 12 条 `/design-system/*` 路由 × 5 视口（`360×800`、`390×844`、`768×1024`、`1280×800`、`1440×900`）全部 HTTP `200`、`show-0XX` 可见、零控制台/页面报错、零横向溢出 |

---

## 3. 五张多视口真实浏览器截图与视觉复检

在 `pnpm start --port 3106` 上等待 `networkidle` 采集全部 5 张截图，随后立即停止服务守护进程：

| 路由                    | 视口          |  HTTP | 横向溢出                | 报错数 | 截图证据                                                             |
| :---------------------- | :------------ | ----: | :---------------------- | -----: | :------------------------------------------------------------------- |
| `/design-system`        | `1440 × 1024` | `200` | `false` (`1440 / 1440`) |    `0` | [s06-overview-1440x1024.png](screenshots/s06-overview-1440x1024.png) |
| `/design-system`        | `390 × 844`   | `200` | `false` (`390 / 390`)   |    `0` | [s06-overview-390x844.png](screenshots/s06-overview-390x844.png)     |
| `/design-system/ui-kit` | `2560 × 1440` | `200` | `false` (`2560 / 2560`) |    `0` | [s06-uikit-2560x1440.png](screenshots/s06-uikit-2560x1440.png)       |
| `/design-system/ui-kit` | `1440 × 1024` | `200` | `false` (`1440 / 1440`) |    `0` | [s06-uikit-1440x1024.png](screenshots/s06-uikit-1440x1024.png)       |
| `/design-system/ui-kit` | `1024 × 768`  | `200` | `false` (`1024 / 1024`) |    `0` | [s06-uikit-1024x768.png](screenshots/s06-uikit-1024x768.png)         |

### 视觉复检与修复闭环（实查 `s06-overview-1440x1024.png`、`s06-uikit-1440x1024.png`、`s06-uikit-1024x768.png`、`s06-overview-390x844.png`）

- **初检发现并即时修复的问题**：
  1. 初次 `pnpm format:check` 检出 `pnpm-workspace.yaml`（Storybook 安装时由 pnpm 自动写入的 `minimumReleaseAgeExclude`）格式不符，已由 `@storybook-eval` 格式化并通过复检。
  2. 初次视觉审查 `/design-system`（`1440×1024` 与 `390×844`）发现顶部徽章显示 `◆ 0 展示路由`（根因：Server Component 从 `"use client"` 模块读取 `SHOWCASE_NAV_ITEMS.length` 导致客户端引用代理返回 `0`），已由 `@showcase-core` 修复为 `${SHOWCASE_CARDS.length + 1} 展示路由`（`◆ 12 展示路由`），随后重跑全量 8 项构建/静态/单测门禁、重新截图与专项 E2E `60/60` 复检全部通过。
- **终检结论**：`/design-system`（`1440×1024` / `390×844`）与 `/design-system/ui-kit`（`1440×1024` / `1024×768` / `2560×1440`）暗黑暗金视觉层次清晰、雕花边框与星盘徽记渲染锐利、指标卡片（`26` / `9` / `8` / `50+`）与 8 大 UI Kit 分组卡片排版整齐、零横向溢出与零报错；Sprint 05 遗留的 2 项体验微调（`FavoritesTabs` 264px 窄栏自适应与 `TreeCanvasStage` 图例避让 `MiniMap`）亦已完成落地。
