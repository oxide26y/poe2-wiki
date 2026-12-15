# PoE2 Wiki Desktop V1.0 — Sprint 02 工程与交互测试报告

> **测试日期**：2026-12-15  
> **覆盖任务**：`UI-001` – `UI-020`（20 个基础 UI 组件）  
> **测试基线**：`main`（基于 `5a0483c` + Sprint 02 增量代码，最后一次代码编辑后全量实测）

---

## 1. 全量验证门禁结果

| 检查项                    | 实际执行命令            | 退出码 |      耗时 | 实测结果摘要                                                                                        |
| :------------------------ | :---------------------- | -----: | --------: | :-------------------------------------------------------------------------------------------------- |
| **ESLint 检查**           | `pnpm lint`             |    `0` |  `12.38s` | 零错误、零警告                                                                                      |
| **TypeScript 类型检查**   | `pnpm typecheck`        |    `0` |   `7.52s` | `tsc --noEmit` 零类型错误                                                                           |
| **Prettier 格式校验**     | `pnpm format:check`     |    `0` |   `5.15s` | `All matched files use Prettier code style!`                                                        |
| **结构化数据校验**        | `pnpm validate:data`    |    `0` |   `0.79s` | 7 份 JSON 与 manifest 校验全部 `[PASS]`                                                             |
| **Wiki 内容校验**         | `pnpm validate:content` |    `0` |   `0.76s` | 14 篇文档（13 篇发布、4,481 节点核验）`[PASS]`                                                      |
| **单元测试 (Vitest)**     | `pnpm test`             |    `0` |   `3.59s` | **18 个测试文件 / 73 项单测全部通过**（含新增 `design-system-components.test.ts` 3 项）             |
| **生产构建**              | `pnpm build`            |    `0` |  `20.60s` | Next.js `16.5.1`（Turbopack）46 条静态/SSG 页面构建成功（含 `/design-system/sprint-02`）            |
| **E2E 测试 (Playwright)** | `pnpm test:e2e`         |    `0` | `172.04s` | 5 视口 **210 项用例全部通过**（原 205 项零回归 + 新增 5 视口 `sprint-02-basic-components.spec.ts`） |

---

## 2. 交互与键盘无障碍 E2E 实测覆盖（`tests/e2e/sprint-02-basic-components.spec.ts`）

在 `360×800`、`390×844`、`768×1024`、`1280×800`、`1440×900` 五视口全部实测通过（HTTP `200`，零控制台/页面报错，零横向溢出）：

- **UI-001 – UI-020**：全部 20 个展示容器 `ui-001`..`ui-020` 可见。
- **`SearchInput`**：点击「清空搜索」归空，随后输入 `Spark` 即时同步。
- **`Select`**：聚焦 `role="combobox"`，键盘连按两次 `ArrowDown` + `Enter` 成功选中 `witch`。
- **`Checkbox` & `RadioGroup`**：点击路线 A 复选框正确切换勾选态，切换「BFS 最少跳数」单选项生效。
- **`GameTabs`**：聚焦 `天赋树` Tab 并按 `ArrowRight` 切换到 `路线对比`，对应 `tabpanel` 实时切换。
- **`Dialog` & `Drawer`**：点击打开 `Dialog` 后按 `Escape` 正确关闭；打开 `Drawer` 后点击「关闭抽屉」按钮收起。
- **`DropdownMenu` & `Toast`**：展开菜单点击「导出构筑 JSON」更新状态文本；触发悬浮 `Toast` 后点击「关闭通知」正常销毁。

---

## 3. 四分辨率视觉截图验收（`/design-system/sprint-02`）

| 视口          |  HTTP | 横向溢出                | 报错数 | 截图证据                                                                                        |
| :------------ | ----: | :---------------------- | -----: | :---------------------------------------------------------------------------------------------- |
| `1920 × 1080` | `200` | `false` (`1920 / 1920`) |    `0` | [s02-1920x1080.png](screenshots/s02-1920x1080.png)                                              |
| `1440 × 1024` | `200` | `false` (`1440 / 1440`) |    `0` | [s02-1440x1024.png](screenshots/s02-1440x1024.png) · [整页](screenshots/s02-1440x1024-full.png) |
| `1280 × 800`  | `200` | `false` (`1280 / 1280`) |    `0` | [s02-1280x800.png](screenshots/s02-1280x800.png)                                                |
| `390 × 844`   | `200` | `false` (`390 / 390`)   |    `0` | [s02-390x844.png](screenshots/s02-390x844.png)                                                  |
