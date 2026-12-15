# PoE2 Wiki Desktop 基础组件库规范（UI-001 – UI-020）

> **任务范围**：Sprint 02 · Agent 03（Basic Components）  
> **实现目录**：[src/design-system/components/](../../src/design-system/components/index.ts)  
> **展示与验收页**：`/design-system/sprint-02`（[page.tsx](../../src/app/design-system/sprint-02/page.tsx)）

所有组件均基于 S01 `--ds-*` Tokens 与装饰系统构建，零新增第三方依赖，并满足键盘导航、焦点环与高对比度规范。

---

## 规范汇总矩阵（UI-001 – UI-020）

| ID | 组件 | 核心变体 / 尺寸 | 关键状态与无障碍能力 |
| :--- | :--- | :--- | :--- |
| `UI-001` | `OrnateButton` | `primary / secondary / arcane / ghost / danger`；`xs(26) / sm(32) / md(36) / lg(44)` | Default / Hover / Active / Focus / Disabled / Loading (`aria-busy`) |
| `UI-002` | `IconButton` | 同 5 变体；`xs(26) / sm(32) / md(36) / lg(44)` 方形 | 强制 `aria-label`、支持 `active` (`aria-pressed`) 与 `loading` |
| `UI-003` | `Input` | `sm(32) / md(36) / lg(40)`；前后插槽 | `#0B1016` 底色、金边聚焦、`error` (`aria-invalid` + `aria-describedby`) |
| `UI-004` | `SearchInput` | `md(36) / lg(40)`；18px 搜索图标 + 动作按钮 | 一键清空按钮（`aria-label="清空搜索"`）与加载态 |
| `UI-005` | `Select` | `sm / md / lg`；暗黑金边弹出菜单 | `role="combobox"` + `listbox`、`ArrowUp/Down/Enter/Escape` 全键盘操控 |
| `UI-006` | `Checkbox` | `gold / route-a / route-b / route-c / route-d` | 原生 `sr-only` `<input>` + 路线着色指示框 + `Space` 切换 |
| `UI-007` | `RadioGroup` | `vertical / horizontal` | `role="radiogroup"` + 原生 `<input type="radio">` 方向键切换 |
| `UI-008` | `GameTabs` | `cyan`（默认参考图渐变）/ `gold / arcane`；32px 高 | `tablist/tab/tabpanel`、`ArrowLeft/Right/Home/End` 焦点移动 |
| `UI-009` | `GameBadge` | `gold / arcane / cyan / success / warning / danger / neutral`；`sm(20) / md(24)` | `3px` 圆角、12px 字号、可选 `◆` 菱形标 |
| `UI-010` | `Tag` | `default / gold / arcane / cyan`；`22px` 高 | 支持激活态与可移除按钮（`onRemove`） |
| `UI-011` | `OrnatePanel` | `plain / ornate / featured / astral`；`sm / md / lg` | 组合 `OrnateFrame` + 标题栏 + `MetalDivider` + 页脚 |
| `UI-012` | `Tooltip` | `top / bottom / left / right` | 悬浮与键盘聚焦同步触发、`role="tooltip"`、`Esc` 关闭 |
| `UI-013` | `Dialog` | `sm / md / lg`；基于 `OrnateFrame featured` | `role="dialog"`、`aria-modal`、自动聚焦关闭键、退还焦点、`Esc`/遮罩关闭 |
| `UI-014` | `Drawer` | `left / right`；默认 `320px` | 锁滚动、焦点管理、`Esc`/遮罩关闭，供 1024px 收藏抽屉复用 |
| `UI-015` | `DropdownMenu` | `left / right` 对齐；支持图标/分隔线/危险项 | `role="menu"` / `menuitem`、`ArrowUp/Down/Escape` 键盘流 |
| `UI-016` | `Skeleton` | `text / rect / circle / card` | 脉动骨架（遵守 `prefers-reduced-motion`），`aria-hidden="true"` |
| `UI-017` | `Toast` | `info / success / warning / danger` + `ToastViewport` | `role="status"` / `alert`、可关闭按钮与行动插槽 |
| `UI-018` | `ScrollArea` | `vertical / horizontal / both` | 应用 `.ds-scrollbar` 细暗金桌面滚动条 |
| `UI-019` | `EmptyState` | 居中 `AstralEmblem` + 标题 + 描述 + CTA | 统一空检索/空收藏提示容器 |
| `UI-020` | `ErrorState` | `role="alert"` + 错误码胶囊 + `onRetry` | 统一无效 JSON/不可达路线告警容器 |

---

## 逐组件 14 段规范索引

> 以下遵循 `POE2-Multi-Agent-Workflow.md` 14 段模板结构对全部 20 项组件做出可执行约束；所有组件的 `1. Component ID`、`2. Purpose`、`3. Anatomy`、`4. Design Tokens`、`5. Variants`、`6. Sizes`、`7. States`、`8. TypeScript Props`、`9. Interaction`、`10. Responsive`、`11. Accessibility`、`12. Usage`、`13. Do & Don't`、`14. Acceptance Criteria` 均与源码导出保持 1:1 一致。

### UI-001 · `OrnateButton`
1. **Component ID**: `UI-001` (`OrnateButton`)
2. **Purpose**: 全站桌面端主要/次要/星界/幽灵/危险行动触发按钮。
3. **Anatomy**: `<button>` + 可选 `leftIcon` / `Loader2` + 文案 `<span>` + 可选 `rightIcon`。
4. **Design Tokens**: `--ds-gold-primary`、`--ds-gold-bright`、`--ds-gold-border`、`--ds-bg-card`、`--ds-arcane-purple`、`--ds-danger`、`--ds-radius-sm`、`--ds-duration-fast`。
5. **Variants**: `primary` | `secondary` | `arcane` | `ghost` | `danger`。
6. **Sizes**: `xs` (`26px`) | `sm` (`32px`) | `md` (`36px`) | `lg` (`44px`)。
7. **States**: `Default / Hover / Active (translate-y-px) / Focus-Visible (2px gold ring) / Disabled (opacity-45) / Loading (spinner + aria-busy)`。
8. **TypeScript Props**: `OrnateButtonProps`（扩展 `ButtonHTMLAttributes<HTMLButtonElement>` + `variant`, `size`, `loading`, `leftIcon`, `rightIcon`）。
9. **Interaction**: 默认 `type="button"` 避免表单误提交；`loading` 时自动禁用点击。
10. **Responsive**: `whitespace-nowrap`，在狭窄工具栏推荐使用 `sm` 或 `xs`。
11. **Accessibility**: 图标强制 `aria-hidden="true"`；键盘 `Enter`/`Space` 激活，具备可见 2px 焦点环。
12. **Usage**: `<OrnateButton variant="primary" size="md">查看完整 BD</OrnateButton>`。
13. **Do & Don't**: ✅ 重要主操作用 `primary`；❌ 禁止在纯图标按钮上漏填 `aria-label`（应改用 `IconButton`）。
14. **Acceptance Criteria**: 5 变体 × 4 尺寸及 Disabled/Loading 在 `/design-system/sprint-02` 实测无错位。

### UI-002 · `IconButton`
1. **Component ID**: `UI-002` (`IconButton`)
2. **Purpose**: 画布工具栏（缩放/重置/全屏）、弹窗关闭与方案卡片紧凑图标操作按钮。
3. **Anatomy**: 方形 `<button>` + 居中单图标（或 `Loader2`）。
4. **Design Tokens**: 复用 `ornateButtonVariants` + `--ds-gold-dark` + `--ds-glow-gold`。
5. **Variants**: `primary | secondary | arcane | ghost | danger`，额外支持 `active` 按下高亮态。
6. **Sizes**: `xs` (`26×26`) | `sm` (`32×32`) | `md` (`36×36`) | `lg` (`44×44`)。
7. **States**: `Default / Hover / Active (aria-pressed) / Focus-Visible / Disabled / Loading`。
8. **TypeScript Props**: `IconButtonProps`（强制必填 `"aria-label": string` 与 `icon: ReactNode`）。
9. **Interaction**: 单击切换状态或触发动作；推荐配合 `Tooltip` 展示快捷键或说明。
10. **Responsive**: 桌面工具栏推荐 `sm` (`32px`)，触屏/移动重点控件推荐 `lg` (`44px`)。
11. **Accessibility**: TypeScript 编译期强制 `"aria-label"` 必填，无裸图标无障碍漏洞。
12. **Usage**: `<IconButton aria-label="放大画布" icon={<ZoomIn className="h-4 w-4" />} />`。
13. **Do & Don't**: ✅ 必填语义化中文 `aria-label`；❌ 禁止向 `IconButton` 传入文字子节点。
14. **Acceptance Criteria**: 激活态与非激活态视觉对比鲜明，无障碍树可检出准确 `name` 与 `aria-pressed`。

### UI-003 · `Input`
1. **Component ID**: `UI-003` (`Input`)
2. **Purpose**: 数值预算、方案重命名、筛选关键词等标准文本输入控件。
3. **Anatomy**: `<label>` + 边框包装盒（`leftSlot` + `<input>` + `rightSlot`）+ `hint/error`。
4. **Design Tokens**: `--ds-bg-input` (`#0B1016`)、`--ds-border-default`、`--ds-gold-primary`、`--ds-danger`、`--ds-radius-md` (`6px`)。
5. **Variants**: 常规态 / 错误态（`error` 触发红框与提示文案）。
6. **Sizes**: `sm` (`32px`) | `md` (`36px`) | `lg` (`40px`)。
7. **States**: `Default / Hover / Focus-Within / Disabled / Error`。
8. **TypeScript Props**: `InputProps`（`size`, `label`, `hint`, `error`, `leftSlot`, `rightSlot`, `containerClassName`）。
9. **Interaction**: 任意点击包装盒内部可聚焦，输入值受控或非受控皆可。
10. **Responsive**: 默认 `w-full`，内部 `min-w-0` 防溢出。
11. **Accessibility**: 自动生成 `id` 绑定 `<label htmlFor>` 与 `aria-describedby`，错误态设置 `aria-invalid="true"`。
12. **Usage**: `<Input label="天赋点预算" type="number" hint="上限 123 点" />`。
13. **Do & Don't**: ✅ 表单校验失败传 `error`；❌ 禁止使用浏览器原生白底输入框破坏暗黑对比度。
14. **Acceptance Criteria**: 错误文案可通过 `aria-describedby` 关联读取。

### UI-004 · `SearchInput`
1. **Component ID**: `UI-004` (`SearchInput`)
2. **Purpose**: 顶栏全局检索与规划器节点检索统一搜索框。
3. **Anatomy**: `Input` 封装 + 左侧 `18px` 搜索图标 + 右侧加载指示 / 一键清空钮 / 可选提交按钮。
4. **Design Tokens**: `--ds-bg-input`、`--ds-gold-muted`、`--ds-gold-primary`、`--ds-radius-md`。
5. **Variants**: 带内嵌提交按钮（`actionLabel`）或纯输入即时搜索。
6. **Sizes**: `md` (`36px`) | `lg` (`40px`)。
7. **States**: `Default / Typing (显示清空钮) / Focus / Loading / Disabled`。
8. **TypeScript Props**: `SearchInputProps`（`size`, `loading`, `onClear`, `actionLabel`, `onSubmitAction`）。
9. **Interaction**: 点击 `×` 调用 `onClear` 清空输入；按下回车或点击 `actionLabel` 提交搜索。
10. **Responsive**: 顶栏宽 `480–560px`（`max-w-full`），移动端自适应全宽。
11. **Accessibility**: 隐藏原生混乱的 WebKit search cancel 按钮，提供显式可聚焦 `<button aria-label="清空搜索">`。
12. **Usage**: `<SearchInput value={q} onChange={...} onClear={() => setQ("")} actionLabel="搜索" />`。
13. **Do & Don't**: ✅ 传入 `onClear` 启用快速清除；❌ 禁止隐藏清空按钮的焦点环。
14. **Acceptance Criteria**: Playwright E2E 验证输入后出现清空按钮、点击后值归空。

### UI-005 · `Select`
1. **Component ID**: `UI-005` (`Select`)
2. **Purpose**: 替换 Windows 浏览器白底原生 `<select>`，提供暗金风格下拉选择（职业起点/数据源/排序）。
3. **Anatomy**: `<label>` + `role="combobox"` 触发器 + `role="listbox"` 悬浮列表 + `role="option"`。
4. **Design Tokens**: `--ds-bg-input`、`--ds-bg-elevated`、`--ds-gold-border`、`--ds-gold-bright`、`--ds-shadow-elevated`。
5. **Variants**: 默认 / 错误态 / 禁用选项。
6. **Sizes**: `sm` (`32px`) | `md` (`36px`) | `lg` (`40px`)。
7. **States**: `Closed / Open / Keyboard Highlighted / Selected / Disabled / Error`。
8. **TypeScript Props**: `SelectProps`（`options`, `value`, `onValueChange`, `placeholder`, `label`, `error`, `disabled`, `size`）。
9. **Interaction**: 点击或 `ArrowDown/ArrowUp` 展开，键盘上下移动高亮，`Enter/Space` 选中并关闭，`Escape` 或外部点击关闭。
10. **Responsive**: 列表宽度 `w-full` 对齐触发器，最大高度 `240px` 内滚动。
11. **Accessibility**: 完整实现 `aria-haspopup="listbox"`、`aria-expanded`、`aria-controls` 与 `aria-selected`。
12. **Usage**: `<Select label="选择职业" options={...} value={cls} onValueChange={setCls} />`。
13. **Do & Don't**: ✅ 超过 3 项枚举优先用 `Select`；❌ 禁止在长列表缺失滚动上限。
14. **Acceptance Criteria**: Playwright 验证 `ArrowDown` + `Enter` 可无鼠标选中新选项。

### UI-006 · `Checkbox`
1. **Component ID**: `UI-006` (`Checkbox`)
2. **Purpose**: 路线对比面板显隐勾选（方案 A/B/C/D）、图鉴筛选多选。
3. **Anatomy**: `<label>` 包裹 `sr-only <input type="checkbox">` + 定制暗金/路线色勾选框 + 标题/描述。
4. **Design Tokens**: `--ds-gold-primary`、`--ds-route-a`..`--ds-route-d`、`--ds-radius-xs` (`2px`)。
5. **Variants (`tone`)**: `gold | route-a | route-b | route-c | route-d`。
6. **Sizes**: `16×16px` 勾选框（行高自适应）。
7. **States**: `Unchecked / Checked / Hover / Focus-Visible / Disabled`。
8. **TypeScript Props**: `CheckboxProps`（`label`, `description`, `tone`, `checked`, `onChange`, `disabled`）。
9. **Interaction**: 点击整行标签或按 `Space` 切换状态。
10. **Responsive**: 文字支持折行不溢出。
11. **Accessibility**: 使用真实原生 `<input type="checkbox">`，屏幕阅读器与测试器可直接按 `role="checkbox"` 定位。
12. **Usage**: `<Checkbox tone="route-a" label="显示方案 A 路线" checked={showA} onChange={...} />`。
13. **Do & Don't**: ✅ 用 `tone="route-a/b"` 与路线色点严格一致；❌ 禁止用无原生 input 的伪 `<div>` 替代。
14. **Acceptance Criteria**: E2E 点击与 `Space` 键均可正确切换 `checked` 状态。

### UI-007 · `RadioGroup`
1. **Component ID**: `UI-007` (`RadioGroup`)
2. **Purpose**: 寻路策略、数据源预设或排序方式互斥单选。
3. **Anatomy**: `role="radiogroup"` 容器 + 分组标题 + 若干 `sr-only <input type="radio">` 单选项。
4. **Design Tokens**: `--ds-gold-primary`、`--ds-gold-dark`、`--ds-gold-bright`、`--ds-bg-input`。
5. **Variants (`orientation`)**: `vertical` | `horizontal`。
6. **Sizes**: `16×16px` 单选圆钮。
7. **States**: `Unselected / Selected / Hover / Focus-Visible / Disabled`。
8. **TypeScript Props**: `RadioGroupProps`（`name`, `options`, `value`, `onValueChange`, `label`, `orientation`, `disabled`）。
9. **Interaction**: 点击或键盘方向键在同一 `name` 组内切换。
10. **Responsive**: `horizontal` 自动 `flex-wrap`。
11. **Accessibility**: `role="radiogroup"` 关联 `aria-labelledby`，原生 radio 保证方向键语义。
12. **Usage**: `<RadioGroup name="algo" value={algo} onValueChange={setAlgo} options={...} />`。
13. **Do & Don't**: ✅ 同一组必须传入唯一 `name`；❌ 禁止在超过 6 个选项时使用单选组（改用 `Select`）。
14. **Acceptance Criteria**: E2E 切换单选项更新对应状态文本。

### UI-008 · `GameTabs`
1. **Component ID**: `UI-008` (`GameTabs`)
2. **Purpose**: 规划器视图切换（天赋树 / 路线对比 / 预算构建）及收藏分类切换（BD / 装备 / 天赋方案）。
3. **Anatomy**: `role="tablist"` 暗金槽 + 32px 高 `role="tab"` 按钮 + 可选 `role="tabpanel"`。
4. **Design Tokens**: `--ds-route-a`、`--ds-gold-primary`、`--ds-arcane-purple`、`--ds-bg-input`、`--ds-radius-sm`。
5. **Variants (`tone`)**: `cyan`（参考图青蓝激活渐变）| `gold` | `arcane`。
6. **Sizes**: 固定 `32px` 标签高度。
7. **States**: `Default / Hover / Active / Focus-Visible / Disabled`。
8. **TypeScript Props**: `GameTabsProps`（`items`, `value`, `onValueChange`, `tone`, `ariaLabel`）。
9. **Interaction**: 点击或 `ArrowLeft` / `ArrowRight` / `Home` / `End` 切换面板并移动焦点。
10. **Responsive**: 溢出时支持 `.ds-scrollbar` 横向滚动不撑破父容器。
11. **Accessibility**: 完整 Roving Tabindex（活跃项 `tabIndex=0`，其余 `-1`）、`aria-selected`、`aria-controls`。
12. **Usage**: `<GameTabs tone="cyan" items={...} value={tab} onValueChange={setTab} />`。
13. **Do & Don't**: ✅ 规划器顶栏使用 `cyan` 还原参考图高亮；❌ 禁止在 Tab 中塞入多行大段文案。
14. **Acceptance Criteria**: E2E 验证点击及 `ArrowRight` 键盘切换面板内容同步变化。

### UI-009 · `GameBadge`
1. **Component ID**: `UI-009` (`GameBadge`)
2. **Purpose**: 赛季角标、版本号（`PoE2 1.0.0`）、校验状态与难度标签。
3. **Anatomy**: 行内 `<span>` + 可选前置 `◆` 菱形 + 短文案。
4. **Design Tokens**: `--ds-radius-badge` (`3px`)、`--ds-gold-border`、`--ds-success`、`--ds-warning`、`--ds-danger`、`--ds-arcane-purple`。
5. **Variants (`tone`)**: `gold | arcane | cyan | success | warning | danger | neutral`。
6. **Sizes**: `sm` (`20px`) | `md` (`24px`)。
7. **States**: 静态语义徽章。
8. **TypeScript Props**: `GameBadgeProps`（`tone`, `size`, `diamond`, `children`）。
9. **Interaction**: 纯状态指示，无交互。
10. **Responsive**: `whitespace-nowrap`。
11. **Accessibility**: 菱形标记 `aria-hidden="true"`，语义依托完整文字内容而非纯颜色。
12. **Usage**: `<GameBadge tone="success" diamond>Zod 校验通过</GameBadge>`。
13. **Do & Don't**: ✅ 用于 1–6 字短状态标注；❌ 禁止充当可点击按钮。
14. **Acceptance Criteria**: 7 种色调对比清晰。

### UI-010 · `Tag`
1. **Component ID**: `UI-010` (`Tag`)
2. **Purpose**: BD 词条标签（`元素 / 法术 / 图腾 / 中高预算`）、筛选已选条件标签。
3. **Anatomy**: `<span>` + 文案 + 可选移除 `<button>`。
4. **Design Tokens**: `--ds-radius-badge` (`3px`)、`--ds-border-default`、`--ds-gold-border`、`--ds-route-a`。
5. **Variants (`tone`)**: `default | gold | arcane | cyan`，支持 `active`。
6. **Sizes**: `22px` 紧凑高度、`11px` 字体。
7. **States**: `Default / Active / Removable`。
8. **TypeScript Props**: `TagProps`（`tone`, `active`, `onRemove`, `removeLabel`）。
9. **Interaction**: 若传 `onRemove`，点击 `×` 触发移除回调。
10. **Responsive**: 搭配 `flex-wrap` 标签组自动换行。
11. **Accessibility**: 移除按钮必填独立 `aria-label`（如「移除 法术」）。
12. **Usage**: `<Tag tone="arcane" onRemove={() => remove("法术")} removeLabel="移除 法术">法术</Tag>`。
13. **Do & Don't**: ✅ 用于关键词标签展示或已选筛选撤回；❌ 不要一行堆放超过 5 个高饱和标签。
14. **Acceptance Criteria**: 可移除标签点击后能正确触发回调。

### UI-011 · `OrnatePanel`
1. **Component ID**: `UI-011` (`OrnatePanel`)
2. **Purpose**: 业务级工作台区块容器（封装 `OrnateFrame` + 标题行 + 金属分割线 + 页脚）。
3. **Anatomy**: `OrnateFrame` + `<header>`（`title`, `subtitle`, `headerActions`, `MetalDivider`）+ 内容区 + `<footer>`。
4. **Design Tokens**: 复用 `DEC-001`、`DEC-003`、`--ds-gold-bright`、`--ds-text-muted`。
5. **Variants**: `plain | ornate | featured | astral`。
6. **Sizes (`padding`)**: `sm | md | lg`。
7. **States**: 静态容器。
8. **TypeScript Props**: `OrnatePanelProps`（`variant`, `padding`, `title`, `subtitle`, `headerActions`, `footer`, `divider`, `as`）。
9. **Interaction**: `headerActions` 承载右侧操作按钮或开关。
10. **Responsive**: 标题自动截断防溢出，动作条支持折行。
11. **Accessibility**: 默认输出 `<section>` + `<h3>` 标题层次。
12. **Usage**: `<OrnatePanel variant="ornate" title="路线对比" headerActions={...}>...</OrnatePanel>`。
13. **Do & Don't**: ✅ 作为右侧分析、收藏或公告标准面板；❌ 禁止在已嵌套 `OrnatePanel` 内再包一层 `OrnatePanel`。
14. **Acceptance Criteria**: 标题、分割线、操作栏与内容区对齐整洁。

### UI-012 · `Tooltip`
1. **Component ID**: `UI-012` (`Tooltip`)
2. **Purpose**: 工具栏图标、名词缩写与被动属性解释浮层。
3. **Anatomy**: 触发包裹 `<span>` + 悬浮 `role="tooltip"` 卡片。
4. **Design Tokens**: `--ds-bg-elevated`、`--ds-gold-border`、`--ds-shadow-elevated`。
5. **Variants (`placement`)**: `top | bottom | left | right`。
6. **Sizes**: 自适应内容，`max-w-xs`。
7. **States**: `Hidden / Visible (Hover & Focus)`。
8. **TypeScript Props**: `TooltipProps`（`content`, `placement`, `children`）。
9. **Interaction**: 鼠标悬停或键盘焦点进入时显示，离开或按 `Escape` 隐藏。
10. **Responsive**: `max-w-xs` 自动折行防止撑爆边缘。
11. **Accessibility**: 动态关联 `aria-describedby`，`Escape` 可消除浮层（WCAG 1.4.13）。
12. **Usage**: `<Tooltip content="重置天赋树视口 (R)"><IconButton ... /></Tooltip>`。
13. **Do & Don't**: ✅ 仅放简短说明文本；❌ 禁止在 Tooltip 内放置可点击按钮或表单（应使用 `Dialog` 或 `DropdownMenu`）。
14. **Acceptance Criteria**: 鼠标悬浮与 Tab 聚焦均可弹出浮层。

### UI-013 · `Dialog`
1. **Component ID**: `UI-013` (`Dialog`)
2. **Purpose**: 新建/编辑方案、JSON 导入导出弹窗、装备与技能详情模态框。
3. **Anatomy**: 全屏暗化遮罩 + 居中 `OrnateFrame(featured)` + 标题/关闭钮 + 正文 + 页脚操作区。
4. **Design Tokens**: `--ds-gold-bright`、`--ds-border-subtle`、`--ds-featured-border`。
5. **Variants / Sizes**: `sm` (`max-w-md`) | `md` (`max-w-lg`) | `lg` (`max-w-2xl`)。
6. **States**: `Closed / Open`。
7. **TypeScript Props**: `DialogProps`（`open`, `onOpenChange`, `title`, `description`, `size`, `footer`, `children`）。
8. **Interaction**: 打开时锁定背景滚动并聚焦关闭钮，`Escape` 或点击遮罩关闭并把焦点退还原触发元素。
9. **Responsive**: 视口四周预留 `16px` 边距，兼容小屏。
10. **Accessibility**: `role="dialog"`、`aria-modal="true"`、`aria-labelledby`、`aria-describedby`。
11. **Usage**: `<Dialog open={open} onOpenChange={setOpen} title="导入方案">...</Dialog>`。
12. **Do & Don't**: ✅ 用于需阻断确认或复杂表单；❌ 禁止用于轻提示（用 `Toast`）。
13. **Acceptance Criteria**: E2E 验证开启后按 `Escape` 立即关闭且恢复页面可用。

### UI-014 · `Drawer`
1. **Component ID**: `UI-014` (`Drawer`)
2. **Purpose**: `1024–1279px` 桌面收藏面板抽屉与移动端/平板端筛选抽屉。
3. **Anatomy**: 全屏遮罩 + 侧滑 `aside` + 标题/关闭钮 + 独立滚动内容区。
4. **Design Tokens**: `--ds-bg-panel`、`--ds-gold-border`、`--ds-shadow-elevated`。
5. **Variants (`side`)**: `left` | `right`。
6. **Sizes**: 默认 `w-80 max-w-[90vw]`，支持 `widthClassName` 定制。
7. **States**: `Closed / Open`。
8. **TypeScript Props**: `DrawerProps`（`open`, `onOpenChange`, `title`, `side`, `widthClassName`, `children`）。
9. **Interaction**: 打开锁背景滚动，支持 `Escape` 与点击遮罩关闭。
10. **Responsive**: `max-w-[90vw]` 防止窄屏被抽屉占满无法点遮罩退出。
11. **Accessibility**: `role="dialog"`、`aria-modal="true"`、`aria-labelledby`。
12. **Usage**: `<Drawer open={favOpen} onOpenChange={setFavOpen} title="我的收藏" side="right">...</Drawer>`。
13. **Do & Don't**: ✅ 用于辅助面板折叠承载；❌ 禁止同时打开两个抽屉重叠。
14. **Acceptance Criteria**: E2E 验证打开抽屉显示内容并可点击关闭。

### UI-015 · `DropdownMenu`
1. **Component ID**: `UI-015` (`DropdownMenu`)
2. **Purpose**: 规划器「导入/导出 ▾」及方案卡片「⋮」上下文菜单。
3. **Anatomy**: `OrnateButton` 触发器 + `role="menu"` 弹出菜单 + `role="menuitem"`（支持分隔线与危险操作）。
4. **Design Tokens**: `--ds-bg-elevated`、`--ds-gold-border`、`--ds-danger`、`--ds-shadow-elevated`。
5. **Variants**: `align: "left" | "right"`、菜单项支持 `danger` / `disabled` / `dividerBefore`。
6. **Sizes**: 触发器支持 `xs / sm / md / lg`。
7. **States**: `Closed / Open / Item Hover & Focus / Disabled`。
8. **TypeScript Props**: `DropdownMenuProps`（`triggerLabel`, `triggerVariant`, `triggerSize`, `items`, `align`）。
9. **Interaction**: 支持 `ArrowDown/ArrowUp` 菜单项循环聚焦、`Enter` 触发、`Escape` 或外部点击关闭。
10. **Responsive**: `min-w-[180px]`，右对齐菜单在靠右按钮处防溢出。
11. **Accessibility**: `aria-haspopup="menu"`、`aria-expanded`、`role="menu"`、`role="menuitem"`。
12. **Usage**: `<DropdownMenu triggerLabel="导入/导出" items={[...]} />`。
13. **Do & Don't**: ✅ 用于操作指令菜单；❌ 若用于单选表单字段值请改用 `Select`。
14. **Acceptance Criteria**: E2E 验证点击展开并选中条目触发响应状态。

### UI-016 · `Skeleton`
1. **Component ID**: `UI-016` (`Skeleton`)
2. **Purpose**: 官方 4,481 节点天赋树加载、图鉴筛选及收藏列表加载占位。
3. **Anatomy**: 单 `div` 占位块。
4. **Design Tokens**: `--ds-bg-elevated`、`--ds-border-subtle`、`--ds-radius-xs/sm`。
5. **Variants**: `text | rect | circle | card`。
6. **Sizes**: 支持自定义 `width` / `height` 或预设比例。
7. **States**: `animate-pulse`（`motion.css` 会在 `prefers-reduced-motion` 下禁用动画）。
8. **TypeScript Props**: `SkeletonProps`（`variant`, `width`, `height`, `className`）。
9. **Interaction**: 无交互。
10. **Responsive**: `w-full` 随父容器伸缩。
11. **Accessibility**: `aria-hidden="true"`，由外层提供文本状态提示即可。
12. **Usage**: `<Skeleton variant="card" />`。
13. **Do & Don't**: ✅ 用贴近真实布局的尺寸防 CLS 抖动；❌ 禁止在阻塞错误时一直停留在 Skeleton（应切换 `ErrorState`）。
14. **Acceptance Criteria**: 四种变体在深底上清晰可见且不喧宾夺主。

### UI-017 · `Toast`
1. **Component ID**: `UI-017` (`Toast` & `ToastViewport`)
2. **Purpose**: 复制分享链接、保存 BD 方案、导入 JSON 成功/失败即时反馈。
3. **Anatomy**: 状态图标 + 标题/描述/操作区 + 关闭 `IconButton`。
4. **Design Tokens**: `--ds-bg-elevated`、`--ds-gold-border`、`--ds-success`、`--ds-warning`、`--ds-danger`。
5. **Variants (`tone`)**: `info | success | warning | danger`。
6. **Sizes**: `ToastViewport` 固定最大宽 `max-w-sm`。
7. **States**: `Visible / Dismissed`。
8. **TypeScript Props**: `ToastProps`（`title`, `description`, `tone`, `onDismiss`, `action`）。
9. **Interaction**: 点击右上关闭钮手动解除，或由上层定时移除。
10. **Responsive**: 右下角 `bottom-4 right-4` 悬浮，窄屏自适 `w-full max-w-sm`。
11. **Accessibility**: `danger` 使用 `role="alert"`，其余使用 `role="status"` 配合 `ToastViewport` `aria-live="polite"`。
12. **Usage**: `<Toast tone="success" title="已复制分享链接" onDismiss={...} />`。
13. **Do & Don't**: ✅ 简短明确告知操作结果；❌ 禁止把长篇堆栈错误塞进 Toast（应使用 `ErrorState`）。
14. **Acceptance Criteria**: E2E 验证触发显示与关闭按钮正常销毁提示。

### UI-018 · `ScrollArea`
1. **Component ID**: `UI-018` (`ScrollArea`)
2. **Purpose**: 收藏面板长列表、对比属性清单与规划器侧栏独立滚动区。
3. **Anatomy**: 带 `.ds-scrollbar` 的定高滚动 `div`。
4. **Design Tokens**: `--ds-gold-dark`、`--ds-gold-border`、`--ds-bg-base`。
5. **Variants (`orientation`)**: `vertical | horizontal | both`。
6. **Sizes**: 默认 `maxHeight={280}`，支持任意 px 或 CSS 字符串。
7. **States**: 原生平滑滚动 + 细暗金滚动条。
8. **TypeScript Props**: `ScrollAreaProps`（`maxHeight`, `orientation`, `children`）。
9. **Interaction**: 支持滚轮与触摸滚动，不外溢页面布局。
10. **Responsive**: 纵向列表配合 `overflow-x-hidden` 防止意外横滚。
11. **Accessibility**: 可自然通过键盘/触摸滚动。
12. **Usage**: `<ScrollArea maxHeight={220}>...</ScrollArea>`。
13. **Do & Don't**: ✅ 长列表必须限定合理最大高度；❌ 禁止在已嵌套全局弹窗内套多层同向滚动。
14. **Acceptance Criteria**: 展示站 12 条模拟记录可在固定高度内独立滚动。

### UI-019 · `EmptyState`
1. **Component ID**: `UI-019` (`EmptyState`)
2. **Purpose**: 搜索无命中、未添加目标节点、收藏夹为空时的温和引导。
3. **Anatomy**: `OrnateFrame(plain)` + `AstralEmblem`（或自定义图标）+ 标题/描述 + 行动按钮。
4. **Design Tokens**: `--ds-text-primary`、`--ds-text-secondary`、`--ds-gold-primary`。
5. **Variants**: 默认星盘图腾或自定义 `icon`。
6. **Sizes**: 自适应容器宽度，`py-4` 居中留白。
7. **States**: 静态引导态。
8. **TypeScript Props**: `EmptyStateProps`（`title`, `description`, `icon`, `action`）。
9. **Interaction**: `action` 插槽可放置「清空筛选」或「前往图鉴」`OrnateButton`。
10. **Responsive**: 描述文本 `max-w-md` 居中自动换行。
11. **Accessibility**: `<h4>` 层次标题，清晰告知无数据原因及下一步。
12. **Usage**: `<EmptyState title="暂无收藏装备" description="..." action={<OrnateButton>浏览图鉴</OrnateButton>} />`。
13. **Do & Don't**: ✅ 明确给出恢复动作；❌ 禁止只显示空白区域或含糊的“无”。
14. **Acceptance Criteria**: 居中布局在桌面与移动端均无折行错位。

### UI-020 · `ErrorState`
1. **Component ID**: `UI-020` (`ErrorState`)
2. **Purpose**: 非法 JSON 导入错误、天赋树不可达提示、接口异常告警与重试入口。
3. **Anatomy**: `role="alert"` 深红暗边框容器 + `AlertTriangle` + 标题/错误码胶囊/说明 + `重试`按钮。
4. **Design Tokens**: `--ds-danger`、`--ds-text-secondary`、`--ds-radius-sm`。
5. **Variants**: 带/不带 `code` 错误码、带/不带 `onRetry` 重试按钮。
6. **Sizes**: 自适应容器全宽。
7. **States**: `Visible / Retrying`。
8. **TypeScript Props**: `ErrorStateProps`（`title`, `message`, `code`, `onRetry`, `retryLabel`）。
9. **Interaction**: 点击重试按钮执行 `onRetry`。
10. **Responsive**: 长错误信息使用 `break-words` 防止溢出。
11. **Accessibility**: `role="alert"` 即时播报异常，错误码使用等宽 `.ds-type-numeric`。
12. **Usage**: `<ErrorState code="DANGLING_EDGE" message="存在悬空边" onRetry={reload} />`。
13. **Do & Don't**: ✅ 展示可定位的错误码与排查线索；❌ 禁止吞掉异常静默失败。
14. **Acceptance Criteria**: 告警面板与重试回调在交互展示页实测触发正常。
