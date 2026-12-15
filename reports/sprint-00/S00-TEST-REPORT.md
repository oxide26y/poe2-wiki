# PoE2 Wiki Desktop V1.0 — Sprint 00 工程验证测试报告

> **测试日期**：2026-12-15  
> **测试分支与基线**：`main` @ `20571b9`（附加 Sprint 00 治理与报告 Markdown，未修改任何源码）  
> **执行原则**：所有命令均在最后一次文档定稿前后按实际项目配置真实运行，不筛选、不跳过断言、不虚构结果。

---

## 1. 全量门禁执行汇总

| 检查项                    | 实际执行命令                               | 退出码 |      耗时 | 实测结果摘要                                                                                                       |
| :------------------------ | :----------------------------------------- | -----: | --------: | :----------------------------------------------------------------------------------------------------------------- |
| **ESLint 检查**           | `pnpm lint`                                |    `0` |  `68.09s` | `eslint .` 零报错、零警告通过（`crawl-output/**` 按用户既有配置忽略）                                              |
| **TypeScript 类型检查**   | `pnpm typecheck`                           |    `0` |  `14.25s` | `tsc --noEmit` 零类型错误通过                                                                                      |
| **Prettier 格式校验**     | `pnpm format:check`                        |    `0` |   `4.90s` | `All matched files use Prettier code style!`                                                                       |
| **结构化数据校验**        | `pnpm validate:data`                       |    `0` |   `1.83s` | `manifest.json`、4,481 节点主树、26 升华（506 节点）、12 职业、1,248 技能、2,030 装备与 10 节点示例图全部 `[PASS]` |
| **Wiki 内容校验**         | `pnpm validate:content`                    |    `0` |   `0.74s` | `content/mechanics/` 共 14 篇，已发布 13 篇、草稿 1 篇，节点引用核验 4,481 个全部 `[PASS]`                         |
| **单元测试 (Vitest)**     | `pnpm test`                                |    `0` |   `6.33s` | **16 个测试文件 / 66 项单测全部通过**（`0` 跳过、`0` 失败）                                                        |
| **生产构建**              | `pnpm build`                               |    `0` |  `21.54s` | 生成搜索索引 `8,290` 条（`7,959.2 KB`），Next.js `16.5.1`（Turbopack）44 条静态/SSG 页面构建成功                   |
| **E2E 测试 (Playwright)** | `pnpm test:e2e`                            |    `0` | `161.06s` | 5 视口（`360×800`、`390×844`、`768×1024`、`1280×800`、`1440×900`）**200 项用例全部通过**                           |
| **真实浏览器基线启动**    | `pnpm dev --port 3000` + Chromium 无头实采 |    `0` |     `41s` | `/ `（1920/1440/1280/390）与 `/passive-tree`（1440）全部 HTTP `200`、零 `pageerror`、零横向溢出                    |

---

## 2. 关键实测日志摘录

### 2.1 数据与内容校验（`validate:data` & `validate:content`）

```text
[PASS] data/manifest.json (schema=1.0.0, status=verified, isSample=false)
[PASS] data/passive-tree/poe2-1.0.0.json (nodes=4481, edges=5181, classStarts=12, status=verified)
[PASS] data/passive-tree/sample-graph.json (nodes=10, edges=11, classStarts=2, status=sample)
[PASS] data/ascendancies/poe2-1.0.0.json (ascendancies=26, totalNodes=506)
[PASS] data/classes/poe2-1.0.0.json (classes=12, ascendancies=26)
[PASS] data/skills/poe2-1.0.0.json (gems=1248, active=587, support=661)
[PASS] data/items/poe2-1.0.0.json (items=2030, base=1595, unique=435, status=verified)
[PASS] content/mechanics/: total=14, published=13, nonPublished=1, passiveTreeNodesVerified=4481
```

### 2.2 单元测试（`pnpm test`）

```text
 Test Files  16 passed (16)
      Tests  66 passed (66)
   Duration  3.00s (命令总耗时 6.33s)
```

### 2.3 生产构建（`pnpm build`）

```text
[OK] Built search index -> src/generated/search-index.json (wiki=13, classes=12, skills=1248, items=2030, nodes=4481, ascendancies=26, ascendancyNodes=506, total=8290, 7959.2 KB)
▲ Next.js 16.5.1 (Turbopack)
✓ Compiled successfully in 8.6s
✓ Generating static pages using 15 workers (44/44) in 1924ms
```

### 2.4 端到端测试（`pnpm test:e2e`）

```text
Running 200 tests using 4 workers
[T01:desktop-1440] Canvas2D -> render=1019.5 ms, avg=16.99 ms, fps=58.9 fps, domNodes=1, heap=24.8 MB
[T01:desktop-1440] SVG      -> render=8181 ms, avg=136.35 ms, fps=7.3 fps, domNodes=4091, heap=24.8 MB
  200 passed (2.7m)
```

---

## 3. 未执行项与环境说明

1. **Storybook 检查未执行**：仓库未安装 Storybook（`INIT-006` 阻塞中，须等待人工审批引入依赖及兼容验证）。
2. **`2560×1440` 与 `1024×768` E2E 自动化回归未纳入现有 CI**：当前 `playwright.config.ts` 覆盖 `360 / 390 / 768 / 1280 / 1440×900`；Sprint 00 额外用真实浏览器脚本完成了 `1920×1080`、`1440×1024`、`1280×800`、`390×844` 视觉基线截图（详见 [S00-VISUAL-BASELINE.md](S00-VISUAL-BASELINE.md)）。
3. **本机 Dev 模式 HMR 提示说明**：在独立无头浏览脚本访问 `next dev` 时，控制台记录了 2 条 `/_next/hmr` WebSocket 握手提示，属 Next.js dev server 在无头截图脚本下的预期行为，无任何 React/JS 业务错误。
