# PoE2 Wiki Web PC V1.0 — Sprint 04 工程与首页工作台回归测试报告

> **测试日期**：2026-12-16  
> **覆盖任务**：`HOME-001` – `HOME-010`（10 个 Web PC 首页组件与工作台组装）  
> **测试基线**：`main`（`9a45a13` + Sprint 04 本地增量，最后一次代码编辑后全量复测通过）

---

## 1. 全量验证门禁结果（最终代码修改后实测）

联合门禁链（`pnpm lint && pnpm typecheck && pnpm format:check && pnpm validate:data && pnpm validate:content && pnpm test && pnpm build && pnpm test:e2e`）完整执行退出码 `0`（总耗时 `3m37s`）：

| 检查项                    | 实际执行命令            | 退出码 | 实测输出 / 耗时摘要                                                                                                 |
| :------------------------ | :---------------------- | -----: | :------------------------------------------------------------------------------------------------------------------ |
| **ESLint 检查**           | `pnpm lint`             |    `0` | `eslint .` 零错误、零警告                                                                                           |
| **TypeScript 类型检查**   | `pnpm typecheck`        |    `0` | `tsc --noEmit` 零类型错误                                                                                           |
| **Prettier 格式校验**     | `pnpm format:check`     |    `0` | `All matched files use Prettier code style!`                                                                        |
| **结构化数据校验**        | `pnpm validate:data`    |    `0` | 7 份 JSON 与 manifest 校验全部 `[PASS]`（`nodes=4481`, `gems=1248`, `items=2030`, `classes=12`, `ascendancies=26`） |
| **Wiki 内容校验**         | `pnpm validate:content` |    `0` | `[PASS] content/mechanics/: total=14, published=13, nonPublished=1, passiveTreeNodesVerified=4481`                  |
| **单元测试 (Vitest)**     | `pnpm test`             |    `0` | **20 个测试文件 / 81 项单测全部通过**（`2.61s`，含新增 `design-system-home.test.ts` 4 项）                          |
| **生产构建**              | `pnpm build`            |    `0` | Next.js `16.5.1`（Turbopack）**48 条静态/SSG 页面与动态路由构建成功**（含 `/design-system/sprint-04`）              |
| **E2E 测试 (Playwright)** | `pnpm test:e2e`         |    `0` | **5 视口共 230 项用例全部通过**（`2.9m`，含 `sprint-04-web-homepage.spec.ts` 10 项：5 视口 + `1024×768` 专项）      |

---

## 2. 交互、真实数据与插画 E2E 覆盖（`tests/e2e/sprint-04-web-homepage.spec.ts`）

在 `360×800`、`390×844`、`768×1024`、`1280×800`、`1440×900` 及专项 `1024×768` 视口全部实测通过（HTTP `200`，零页面/控制台报错，零横向溢出）：

- **HOME-001 – HOME-010**：全部 10 个测试锚点（`home-001`..`home-010`）可见且 `scrollWidth <= innerWidth`。
- **真实数据真实性（`AGENTS.md` 规则 10）**：验证页面真实展示 `4,481` 天赋节点、`1,248` 技能宝石与 `2,030` 装备与暗金，无虚构交易行市价或占位数值。
- **分离插画物理尺寸**：3 张 `DatabaseEntryCard`（`home-005`）内 `<img>` 边界盒均实测 `>= 60×60px`。
- **`GameTabs` 机制筛选**：点击 `防御体系` 标签后，`home-article-card-energy-shield` 保持可见、`home-article-card-freeze` 正确过滤隐藏。
- **`GlobalSearch` & `1024×768` Drawer**：顶栏检索框可正常输入同步；`1024×768` 下「图鉴与工具收藏夹」Drawer 按钮正常打开并以 `Escape` 关闭。

---

## 3. 六分辨率真实浏览器截图验收与视觉修复复检（`/design-system/sprint-04`）

### 3.1 首轮视觉检查发现并修复的问题

- **缺陷定位**：首轮截图检查发现 `DatabaseEntryCard`（`home-005`）左侧 SVG 插画（`entry-skills-art.svg`、`entry-items-art.svg`、`entry-wiki-art.svg`）高度坍塌未显影，根因是 `OrnateFrame` 内部默认包裹了一层 `<div className="relative z-10">` 块级容器，导致外层 `flex items-stretch` 未作用于左右子栏；此外 `SeasonHeroBanner` 默认 `heavy` 遮罩偏深。
- **修复与复检**：在 `database-entry-card.tsx` 显式增加 `<div className="flex min-h-[96px] items-stretch">` 并调整左插画 `scrim="light"`，将 `SeasonHeroBanner` 遮罩调为 `scrim="medium"`，并在 E2E 中新增 `img` 尺寸边界盒校验后重跑全量门禁与重新截图复检。

### 3.2 修复后 6 视口复检截图汇总

| 视口          |  HTTP | 横向溢出                | 报错数 | 截图证据                                                                                        |
| :------------ | ----: | :---------------------- | -----: | :---------------------------------------------------------------------------------------------- |
| `2560 × 1440` | `200` | `false` (`2560 / 2560`) |    `0` | [s04-2560x1440.png](screenshots/s04-2560x1440.png)                                              |
| `1920 × 1080` | `200` | `false` (`1920 / 1920`) |    `0` | [s04-1920x1080.png](screenshots/s04-1920x1080.png)                                              |
| `1440 × 1024` | `200` | `false` (`1440 / 1440`) |    `0` | [s04-1440x1024.png](screenshots/s04-1440x1024.png) · [整页](screenshots/s04-1440x1024-full.png) |
| `1280 × 800`  | `200` | `false` (`1280 / 1280`) |    `0` | [s04-1280x800.png](screenshots/s04-1280x800.png)                                                |
| `1024 × 768`  | `200` | `false` (`1024 / 1024`) |    `0` | [s04-1024x768.png](screenshots/s04-1024x768.png)                                                |
| `390 × 844`   | `200` | `false` (`390 / 390`)   |    `0` | [s04-390x844.png](screenshots/s04-390x844.png)                                                  |

> 复检确认：`SeasonHeroBanner` 右侧星门插画与 3 张 `DatabaseEntryCard` 左侧插画均清晰显影、前景对比度良好，`WorkspaceGrid` 在宽屏下四栏并排、`1024×768` 收起收藏栏为 Drawer、`390×844` 垂直流式排版与 7 格底部导航零溢出、零裁切。
