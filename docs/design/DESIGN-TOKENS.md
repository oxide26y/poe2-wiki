# PoE2 Wiki Desktop Design Tokens 规范（TOKEN-001 – TOKEN-011）

> **任务范围**：Sprint 01 · Agent 01（Design Tokens）  
> **实施目录**：[src/design-system/tokens/](../../src/design-system/tokens/index.ts)  
> **隔离与迁移原则**：遵循 [ADR-007](../adr/ADR-007-desktop-v1-architecture-alignment.md)，所有新 Token 使用 `--ds-*` 命名空间与 `.ds-theme` 作用域导入 [globals.css](../../src/app/globals.css)，确保现网 Vaal Codex v1.4+ 页面零破坏。

---

## 1. 样式文件清单

| 任务 ID | 文件 | 职责 |
| :--- | :--- | :--- |
| `TOKEN-001` | `colors.css` | 26 个桌面设计色彩 Token（7 个表面层、5 个暗金、3 个文字阶梯、2 个边框、2 个星界光晕、4 个规划路线色、3 个语义状态） |
| `TOKEN-002` | `typography.css` | `Noto Serif SC / Cinzel`、`Noto Sans SC / Inter`、`JetBrains Mono` 字体栈与 9 级字号阶梯（`36/48` 至 `12/18`） |
| `TOKEN-003` | `spacing.css` | `4/8/12/16/20/24/32/48px` 间距阶梯及桌面三栏固定尺寸常量（侧栏 `144px`、顶栏 `112px` 等） |
| `TOKEN-004` | `radius.css` | 严格收敛为 `2px / 3px(badge) / 4px / 6px` |
| `TOKEN-005` | `borders.css` | `1px` 细线边框语义组合（精细分割线、暗金边框、高亮金边、星界边框） |
| `TOKEN-006` | `shadows.css` | 面板立体投影、双线雕花内嵌阴影、金边焦点环与克制路线发光 |
| `TOKEN-007` | `motion.css` | `120ms / 200ms / 320ms / 2400ms` 动效节奏与 `prefers-reduced-motion` 无障碍降级 |
| `TOKEN-008` | `breakpoints.css` | 桌面工作台响应式断点（`768 / 1024 / 1280 / 1440 / 1920 / 2560px`） |
| `TOKEN-009` | `game-colors.css` | 天赋树节点态、规划路线 A/B/C/D、装备稀有度与三维属性色 |
| `TOKEN-010` | `dark-fantasy.css` | 总入口聚合文件及 `.ds-theme`、`.ds-panel-surface`、`.ds-card-surface`、`.ds-ornate-border`、`.ds-scrollbar` 工具类 |

---

## 2. 对比度与可读性红线校验

经单元测试 `tests/unit/design-system-tokens.test.ts` 逐项计算 WCAG 2.1 相对亮度对比度（`>= 4.5:1` 达标 AA）：
- `--ds-text-primary`（`#E8E1D5`）在 `--ds-bg-base`（`#080B10`）、`--ds-bg-panel`（`#10151C`）、`--ds-bg-card`（`#151B23`）上均远超 `10:1`（`>= 13.0:1`）。
- `--ds-text-secondary`（`#B4B0A8`）在上述三层背景上均 `>= 7.5:1`。
- `--ds-gold-primary`（`#D4B780`）在上述三层背景上均 `>= 8.0:1`。
- `--ds-text-muted`（`#8B9097`）仅用于占位符、非关键辅助图标与弱提示，禁止承载长篇正文。

---

## 3. PC 与 Mobile 共享规则与使用约束

1. **禁止硬编码色值**：所有新组件仅允许引用 `var(--ds-*)` 或 `.ds-theme` 语义变量。
2. **克制使用星界发光**：`--ds-glow-arcane-purple` / `--ds-glow-route-a/b` 仅可用于选中 Tab、激活导航项与焦点路线连线，不得用于普通正文卡片。
3. **等宽数字对齐**：所有点数统计、对比表属性增益、预算造价必须附加 `.ds-type-numeric`（`JetBrains Mono` + `tabular-nums`）。
4. **字体加载韧性**：`Noto Serif SC`、`Cinzel`、`Noto Sans SC`、`Inter`、`JetBrains Mono` 通过 `next/font/google` 注入变量，并在 `typography.css` 保留系统字体兜底，离线或阻塞环境下不阻塞渲染。
