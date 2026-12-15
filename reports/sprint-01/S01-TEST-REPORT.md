# PoE2 Wiki Desktop V1.0 — Sprint 01 工程与视觉测试报告

> **测试日期**：2026-12-15  
> **覆盖任务**：`INIT-009`、`TOKEN-001` – `TOKEN-011`、`DEC-001` – `DEC-008`（共 20 项）  
> **测试环境**：`main`（基于 `b070c85` + Sprint 01 增量代码），本地生产构建 + Playwright Chromium

---

## 1. 自动化验证门禁实测结果

| 检查项                    | 实际执行命令            | 退出码 |      耗时 | 实测结果摘要                                                                                     |
| :------------------------ | :---------------------- | -----: | --------: | :----------------------------------------------------------------------------------------------- |
| **ESLint 检查**           | `pnpm lint`             |    `0` |  `12.15s` | 零报错、零警告                                                                                   |
| **TypeScript 类型检查**   | `pnpm typecheck`        |    `0` |   `5.23s` | `tsc --noEmit` 零错误                                                                            |
| **Prettier 格式校验**     | `pnpm format:check`     |    `0` |   `6.66s` | `All matched files use Prettier code style!`                                                     |
| **结构化数据校验**        | `pnpm validate:data`    |    `0` |   `1.89s` | 7 份 JSON 与 manifest 校验全部 `[PASS]`                                                          |
| **Wiki 内容校验**         | `pnpm validate:content` |    `0` |   `1.54s` | 14 篇文档（13 篇发布、4,481 节点核验）`[PASS]`                                                   |
| **单元测试 (Vitest)**     | `pnpm test`             |    `0` |  `11.35s` | **17 个测试文件 / 70 项单测全部通过**（含新增 `design-system-tokens.test.ts` 4 项）              |
| **生产构建**              | `pnpm build`            |    `0` |  `47.84s` | Next.js `16.5.1`（Turbopack）45 条路由构建成功（含 `/design-system/sprint-01`）                  |
| **E2E 测试 (Playwright)** | `pnpm test:e2e`         |    `0` | `203.68s` | 5 视口 **205 项用例全部通过**（原 200 项零回归 + 新增 5 视口 `sprint-01-design-system.spec.ts`） |

---

## 2. 新增单测与对比度校验明细（`tests/unit/design-system-tokens.test.ts`）

1. **文件完备性**：校验 `src/design-system/tokens/` 全部 10 份 CSS 与 `DESKTOP_COLOR_TOKENS`（26 色）、`DESKTOP_TYPOGRAPHY_SCALE`（9 级）、`DESKTOP_SPACING_TOKENS`（8 档）、`DESKTOP_RADIUS_TOKENS`（`2/3/4/6px`）、`DESKTOP_BREAKPOINTS`（7 档）一致。
2. **色值 1:1 对齐**：正则逐项验证 `colors.css` 内 `--ds-*` 与设计系统目标 Hex 值完全吻合。
3. **WCAG AA 对比度红线**：校验 `--ds-text-primary`（`#E8E1D5`）、`--ds-text-secondary`（`#B4B0A8`）、`--ds-gold-primary`（`#D4B780`）在 `--ds-bg-base`（`#080B10`）、`--ds-bg-panel`（`#10151C`）、`--ds-bg-card`（`#151B23`）上全部满足对比度 `>= 4.5:1`。
4. **独立 SVG 资产校验**：核实 `public/assets/decorations/` 下 5 份矢量文件均存在且不含任何 `<text>` 烘焙文字。

---

## 3. 真实浏览器多视口截图验收（`/design-system/sprint-01`）

通过 `pnpm start --port 3000` 生产服务实测采集 4 视口截图（零 console error、零 page error、零横向溢出）：

| 视口          |  HTTP | 横向溢出                | CSS 变量实测                                                      | 截图证据                                                                                        |
| :------------ | ----: | :---------------------- | :---------------------------------------------------------------- | :---------------------------------------------------------------------------------------------- |
| `1920 × 1080` | `200` | `false` (`1920 / 1920`) | `--ds-bg-base: #080b10` / `--ds-gold-primary: #d4b780`            | [s01-1920x1080.png](screenshots/s01-1920x1080.png)                                              |
| `1440 × 1024` | `200` | `false` (`1440 / 1440`) | `themeBgColor: rgb(8, 11, 16)` / `themeColor: rgb(232, 225, 213)` | [s01-1440x1024.png](screenshots/s01-1440x1024.png) · [整页](screenshots/s01-1440x1024-full.png) |
| `1280 × 800`  | `200` | `false` (`1280 / 1280`) | 同上                                                              | [s01-1280x800.png](screenshots/s01-1280x800.png)                                                |
| `390 × 844`   | `200` | `false` (`390 / 390`)   | 同上                                                              | [s01-390x844.png](screenshots/s01-390x844.png)                                                  |

### 视觉人工复核摘要

- `Foundations` 面板完整呈现 26 色暗金与星界路线色板、9 级 `Cinzel + Noto Serif SC` / `Inter + Noto Sans SC` / `JetBrains Mono` 字体与间距/圆角阶梯。
- `Ornamental System` 完整呈现 `OrnateFrame`（4 变体）、`CornerOrnament`、`MetalDivider`、`AstralEmblem`、`SurfaceTexture`、`GothicBackground`、`MagicGlow` 与 `ArtworkOverlay`，在 `390×844` 移动端流畅堆叠无溢出。
