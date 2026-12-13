# POE2 Wiki 设计规范（Vaal Codex Dark-Gold v1.4+）

> 状态：已落地实施（对齐分支 `feat/mobile-ux-polish`）  
> 参考基准：`https://baike.mihoyo.com/ys/strategy/?bbs_presentation_style=no_header`（结构与层级灵感）×《流放之路 2》（PoE2 `1.0.0`）暗黑典籍美学

---

## 1. 设计目标与风格定位

- **核心风格（瓦尔典籍暗金风 / Vaal Codex Dark-Gold）**：吸收米游社观测枢「多层深炭黑底板 + 低饱和古铜金微装饰 + 桌面双栏门户 / 移动端强收敛」的信息架构效率，同时保持《流放之路 2》克制、冷峻、耐读的暗黑知识库质感。
- **核心纠偏原则（对比度红线）**：实测原版米游社桌面端在暗黑模式下使用浅米白卡片导致浅色链接文字低对比度；本规范明确约定**全站统一采用深黑曜石与炭灰表面（`#111112` → `#242630`）承载浅色高对比文字（`#f4f4f5` / `#d4d4d8`）**，严禁在暗黑主题下混用高亮度浅底卡片配浅字。
- **Web First + Mobile First**：所有规范需同时在 `360px`、`390px`、`768px`、`1280px` 与 `1440px` 视口下保证零横向溢出、清晰阅读节奏与充裕触控面积。

---

## 2. 色彩系统与表面层级 Token

定义于 [`src/app/globals.css`](../../src/app/globals.css)：

| Token 名称 | 色值 | 语义与使用层级 |
| :--- | :--- | :--- |
| `--surface-canvas` / `--background` | `#111112` | 最底层全页画布背景（Deep Obsidian） |
| `--surface-p1` | `#17171c` | 一级容器、吸顶顶栏、底部导航、侧边面板与文章主体容器（`.codex-surface`） |
| `--surface-p2` / `--card` | `#1e1e24` | 二级内容卡片、快捷导航胶囊、专题卡与热门条目（`.codex-card`） |
| `--surface-p3` | `#242630` | 悬浮态表面（Hover）、次级按钮底色 |
| `--gold-accent` / `--accent` | `#d3bc8e` | 主强调香槟古铜金：主按钮底色、活跃 Tab 下划线、菱形 `◆` 标记、「更多内容 >」链接 |
| `--gold-bright` | `#e6d2aa` | 高亮标题、激活导航文本、悬浮态金边文字 |
| `--gold-bronze` | `#684d2f` | 青铜暗金描边：徽章边框、双线公告框外框、图标徽章边框 |
| `--gold-surface` | `rgba(211, 188, 142, 0.1)` | 浅金微透明填充（徽章与光晕点缀） |
| `--line-subtle` | `rgba(255, 255, 255, 0.08)` | 常规精细分割线与卡片描边 |
| `--line-gold` | `rgba(211, 188, 142, 0.28)` | 重点容器/聚焦边框高光 |

### 语义色约束
- **核实状态 / 起点节点**：柔和翠绿（`emerald-300` / `#10b981`），用于官方数据校验标识与天赋树起点环。
- **目标节点 / 信息提示**：天蓝（`sky-300` / `#38bdf8`），用于已选目标节点光环与搜索加载状态。
- **规划路线 / 焦点选中**：高亮琥珀/浅金（`#f59e0b` / `#fef08a`），用于在暗底画布中拉开规划路径与连线层级。

---

## 3. 典籍微装饰与基础 UI 原语

位于 [`src/components/ui/ornament-primitives.tsx`](../../src/components/ui/ornament-primitives.tsx)、[`src/components/ui/button.tsx`](../../src/components/ui/button.tsx) 与 [`src/components/layout/back-to-top-button.tsx`](../../src/components/layout/back-to-top-button.tsx)：

1. **双线古铜金折角框（`OrnateNoticeBox` + `.codex-ornate-box`）**
   - 外框 `1px solid rgba(104, 77, 47, 0.85)` 搭配内阴影双线边框（`inset 0 0 0 2px rgba(23,23,28,0.9), inset 0 0 0 3px rgba(211,188,142,0.24)`）与四角微折角。
   - 标题居中并用 `◆` 菱形左右呼应，适用于版本公告栏、来源声明等核心概览区，阅读正文保持清爽高对比不加花纹干扰。
2. **区块标题行（`SectionHeading`）**
   - 左侧配置青铜金图标徽章（`#2b2417` 底 + `#684d2f` 边 + `#d3bc8e` 图标）或 `◆` 标记，右侧可选展示紧凑「更多内容 >」跳转胶囊。
3. **按钮系统（`Button`）**
   - `default`：古铜金实心（`bg-[#d3bc8e] text-[#111112] hover:bg-[#e6d2aa]`），焦点环统一 `focus-visible:ring-[#d3bc8e]`。
   - `outline`：深炭黑透明边框（`bg-[#17171c]/80 border-white/15 hover:border-[#d3bc8e]/50`）。
4. **悬浮回顶圆钮（`BackToTopButton`）**
   - 基于 `useSyncExternalStore` 订阅页面滚动，`scrollY > 320` 时显示（`data-testid="floating-back-to-top"`，`h-11 w-11`）。
   - 移动端固定在 `bottom-20 right-4`（避开底部导航），桌面端位于 `md:bottom-8 md:right-8`，点击平滑回顶。

---

## 4. 导航壳层与首页门户架构

1. **全站导航骨架（[`src/components/layout/app-shell.tsx`](../../src/components/layout/app-shell.tsx)）**
   - **桌面端（`>= 768px`）**：保留吸顶顶栏（`h-14`，含 `P2` 金徽章与 `v1.4.0 · PoE2 1.0.0` 版本胶囊）与左侧固定导航栏（`md:w-56`，5 个主入口：首页、搜索、机制、职业、天赋树；激活态配 `#2b2417/80` 底色、`#d3bc8e/40` 边框与右侧 `◆` 指示符）。
   - **移动端（`< 768px`）**：底部 5 格固定导航（`min-h-[3.5rem]`），顶部配 `#d3bc8e` 指示条，集成 `pb-[env(safe-area-inset-bottom)]` 安全区适配，`<main>` 底部同步预留 `pb-[calc(5.25rem+env(safe-area-inset-bottom))]`。
2. **首页门户重构（[`src/app/page.tsx`](../../src/app/page.tsx) & [`src/features/home/home-article-tabs.tsx`](../../src/features/home/home-article-tabs.tsx)）**
   - **Hero 氛围搜索区**：展示实时校验统计（主树节点数、职业数、升华数与节点数）及全站快捷搜索框（`min-h-[44px]`，`home-search-input` / `home-search-submit`）。
   - **8 宫格快捷导航（`home-quick-nav`）**：桌面 4×2 胶囊、手机 2×4 紧凑胶囊，圆角边框内含左侧图标徽章 + `◆` 分隔 + 单行短标题。
   - **桌面 7:3 双栏主体（`xl:grid-cols-[minmax(0,1fr)_300px]`，手机单列收敛）**：
     - **左主栏**：2×2 深炭黑高对比「专题探索」卡片（`home-topic-grid`，含低透明度水印图标、`»` 标题与 3 条 `◆` 真实内链）+ 带横向分类 Tab 的「核心机制精选」（`HomeArticleTabs`、`home-category-tab-*`）。
     - **右辅助栏**：双线古铜金折角「版本公告栏」（`home-notice-board`）+ 4 条高频节点/升华「热门直达」（`home-hot-links`：Zealot's Oath `#52`、Chaos Inoculation `#56349`、Titan `Warrior1`、Chronomancer `Sorceress2`）。

---

## 5. 移动端交互、触控与高密度排版规范

1. **Markdown 长表格防挤压（[`src/components/wiki/responsive-markdown-table.tsx`](../../src/components/wiki/responsive-markdown-table.tsx)）**
   - **移动端（`< 640px`）**：SSR 安全地默认渲染 **`卡片视图`**（`wiki-table-mobile-cards`），第 0 列标题置顶、短元数据（<= 24 字符且 <= 4 列）并排为胶囊、长文本（如原始效果）独立成行全宽断行，彻底杜绝列宽被挤压成竖排单字；提供 `wiki-table-view-toggle` 一键切换 **`横向表格`**（`min-w-[560px]` + `overflow-x-auto` + 滑动提示）。
   - **桌面端（`>= 640px`）**：始终渲染横向宽表格，`<th>` 使用 `whitespace-nowrap`。
2. **长文导览目录（[`src/components/wiki/article-toc.tsx`](../../src/components/wiki/article-toc.tsx) & [`src/app/wiki/[slug]/page.tsx`](../../src/app/wiki/[slug]/page.tsx)）**
   - 为正文 `##` 标题生成确定性 `id`（`scroll-mt-20`），顶部提供可折叠目录 `wiki-article-toc` 与 `#top` 回顶锚点，正文行距采用 `leading-7` 搭配 `break-words`。
3. **筛选条与防溢出对齐规则**
   - 全局搜索分类、职业属性筛选、规划器数据源与高亮模式条在移动端统一使用 **单行横向滑动条**（`flex-nowrap overflow-x-auto no-scrollbar pb-1 sm:flex-wrap` + `shrink-0`），避免多行标签挤占手机首屏。
   - 规划器顶部 4 枚操作按钮在移动端采用规范 `2×2` 网格（`min-h-[38px]`），画布上方配置吸顶快速跳转条 `mobile-planner-quick-nav`（直达 `#planner-canvas` / `#planner-search` / `#planner-route` / `#planner-compare`）。
   - 属性/权重等高密度双端行采用 `items-start justify-between gap-3`，左侧 `min-w-0 flex-1 break-words leading-snug` 完整折行（取消会截断长中文译名的 `truncate`），右侧数值 `shrink-0 tabular-nums`。
   - **触控热区基线**：主搜索框与提交按钮 `>= 44px`；筛选按钮、目录项、返回链接与画布控制按钮在移动端 `>= 36px~40px`。

---

## 6. 天赋树画布交互与渲染规范

1. **官方轨道弧线（[`src/features/passive-tree/canvas-edge-draw.ts`](../../src/features/passive-tree/canvas-edge-draw.ts)）**：依据官方导出 `groups`/`orbit` 生成的 `edge.arc = { cx, cy, radius }`（主树 `1,430` 条、升华 `83` 条），通过 `drawPassiveEdgePath` 绘制真实圆弧连接。
2. **滚轮防冲突与指针锚点缩放（[`src/features/passive-tree/canvas-wheel-zoom.ts`](../../src/features/passive-tree/canvas-wheel-zoom.ts)）**：
   - 在画布视口容器通过原生 `addEventListener("wheel", handler, { passive: false })` 无条件调用 `e.preventDefault()` 与 `e.stopPropagation()`（达到 `0.06..3.0` 缩放极限后依然继续拦截，防止页面突然跳动），配合 CSS `overscroll-contain`。
   - 按 `deltaMode` 规范化 `deltaY` 并适配触控板 `ctrlKey` 捏合，以鼠标光标相对中心位置为锚点同步更新 `(x, y, zoom)`。
   - 工具栏提供 `toggle-canvas-fullscreen` 全屏展开模式（`fixed inset-0 z-50` 覆盖视口并锁定 `body` 滚动，支持 `Esc` 退出）。
3. **屏幕空间防重叠标签引擎（[`src/features/passive-tree/canvas-label-layout.ts`](../../src/features/passive-tree/canvas-label-layout.ts)）**：
   - **默认模式（`showAllLabels === false`）**：画布默认隐藏常驻文字，仅渲染当前选中（`inspectedNodeId`）与鼠标悬浮（`hoveredNodeId`）节点完整名称，确保主树与密集升华盘（如 `Sorceress2`）画面清爽无叠字。
   - **常驻避让模式（`toggle-canvas-labels` 开启后）**：在独立屏幕坐标系使用固定清晰字号（`11px` / 焦点 `12px`）与半透明深色胶囊底板绘制；按「悬浮 > 选中 > 起点/目标 > 基石 > 路线 > 核心/珠宝 > 小点」排序，小点仅在选中/悬浮或深度放大（`zoom >= 1.8`）时参与显示；依次检测 `下 → 上 → 右 → 左` 4 方位与已放置标签/视口/节点圆的碰撞并自动隐藏冲突项。
4. **中文属性本地化与构筑分享卡片（[`src/domain/passive-tree/attribute-i18n.ts`](../../src/domain/passive-tree/attribute-i18n.ts)、[`src/features/passive-tree/build-card-exporter.ts`](../../src/features/passive-tree/build-card-exporter.ts)）**：默认渲染 PoE2 中文词缀译名并提供 `toggle-attr-en` 切换英文原文；工具栏支持一键离屏合成并下载 `1200×675` PNG 分享图（`poe2-build-card.png`）。

---

## 7. 自动化验证门禁

- **数据与构建门禁**：`pnpm validate:data`、`pnpm validate:content`、`pnpm build:search-index`、`pnpm typecheck`、`pnpm lint`、`pnpm format:check`、`pnpm build`。
- **单元测试（Vitest）**：`canvas-label-layout.test.ts`（含 `Sorceress2` 真实坐标两两包围盒零重叠断言）、`v140-visual-polish.test.ts` 等全部 13 套 `52` 项单测。
- **端到端与多视口测试（Playwright）**：覆盖 `360×800`、`390×844`、`768×1024`、`1280×800`、`1440×900` 共 `170` 项 E2E 测试，涵盖表格卡片切换、首页门户模块、滚轮零页面滚动、全屏展开与画布标签开关回归。
