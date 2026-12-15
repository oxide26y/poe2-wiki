# PoE2 Wiki Desktop V1.0 组件与现有实现映射表

> **任务范围**：Sprint 00（`INIT-009` / 工程治理准备）  
> **参考基准**：[DESIGN.md](../../DESIGN.md) · [POE2-Desktop-Design-System.md](../../reports/sprint-00/S00-TASK-MAPPING.md) · [POE2-Multi-Agent-Workflow.md](../../docs/agents/README.md)  
> **冲突说明**：存在架构或视觉冲突的条目已标注 `[冲突 C-0X]`，详见 [CONFLICT-REPORT.md](CONFLICT-REPORT.md)。

---

## 1. Foundations & Design Tokens（11 项 · Sprint 01）

| Desktop V1.0 组件/模块 | 目标路径（规划） | 现有对应实现 | 映射结论 | 说明 |
| :--- | :--- | :--- | :--- | :--- |
| `colors.css` | `src/design-system/tokens/colors.css` | `src/app/globals.css`（`:root` 10 色 Token + 语义色） | **需要样式重构** `[冲突 C-02]` | 现行 Vaal Codex `#111112 / #d3bc8e` 与 Desktop V1.0 `#080B10 / #D4B780` 需决定并存或切换 |
| `typography.css` | `src/design-system/tokens/typography.css` | `src/app/layout.tsx`（无自定义字体，系统无衬线栈） | **需要新增实现** `[冲突 C-02]` | 需配置 `Noto Serif SC`、`Cinzel`、`Noto Sans SC`、`Inter`、`JetBrains Mono` 及 9 级字号 |
| `spacing.css` | `src/design-system/tokens/spacing.css` | Tailwind 默认间距 | **需要新增实现** | 显式定义 `4/8/12/16/20/24/32/48px` Token |
| `radius.css` | `src/design-system/tokens/radius.css` | Tailwind `rounded-md/lg/xl/2xl/full` | **需要样式重构** `[冲突 C-02]` | Desktop 规范要求严格收敛为 `2/4/6px` |
| `borders.css` | `src/design-system/tokens/borders.css` | `globals.css`（`--border`、`--line-subtle`、`--line-gold`） | **需要样式重构** | 对齐 `#35383D` / `#242932` / `#786044` |
| `shadows.css` | `src/design-system/tokens/shadows.css` | `globals.css`（`.codex-ornate-box` 内阴影） | **需要新增实现** | 抽离标准立体阴影与聚焦光晕 Token |
| `motion.css` | `src/design-system/tokens/motion.css` | Tailwind `transition-colors/all` | **需要新增实现** | 统一过渡时长、缓动函数与 `prefers-reduced-motion` |
| `breakpoints.css` | `src/design-system/tokens/breakpoints.css` | Tailwind 默认（`sm/md/lg/xl`） | **需要功能扩展** `[冲突 C-07]` | 增补 `1024/1280/1440/1920/2560px` 工作台断点映射 |
| `game-colors.css` | `src/design-system/tokens/game-colors.css` | `passive-tree-canvas.tsx`（`NODE_COLORS`）、`items/skills` 稀有度颜色 | **需要功能扩展** | 抽离 `route-a/b/c/d`、`arcane-purple/blue` 及通货/稀有度色 |
| `dark-fantasy.css` | `src/design-system/tokens/dark-fantasy.css` | `globals.css`（`.codex-surface`、`.codex-card`、`.codex-ornate-box`） | **需要样式重构** | 升级为暗黑幻想 + 星界质感样式工具类 |
| `DESIGN-TOKENS.md` | `docs/design/DESIGN-TOKENS.md` | `docs/design/DESIGN-SPEC.md` | **需要新增实现** | 独立 Desktop V1.0 Token 文档（保留 `DESIGN-SPEC.md` 历史基线） |

---

## 2. Ornamental System 装饰原语（8 项 · Sprint 01）

| Desktop V1.0 组件 | 现有对应实现 | 映射结论 | 说明 |
| :--- | :--- | :--- | :--- |
| `OrnateFrame` | `src/components/ui/ornament-primitives.tsx`（`OrnateNoticeBox` + `.codex-ornate-box`） | **需要样式重构** | 现仅支持 CSS 双线阴影，需抽离为通用 SVG/CSS 雕花边框容器 |
| `CornerOrnament` | `ornament-primitives.tsx` L22-37（4 个 `2x2` `border` 折角 `span`） | **需要样式重构** | 升级为精细 SVG 古典暗金切角装饰 |
| `MetalDivider` | `ornament-primitives.tsx` / `page.tsx`（`border-b` 细线） | **需要新增实现** | 含菱形/星芒中心点的金属分割线 SVG |
| `AstralEmblem` | `app-shell.tsx`（`P2` 金徽章） | **需要新增实现** | 左侧栏顶部星盘徽记 SVG |
| `SurfaceTexture` | `page.tsx`（`bg-[#d3bc8e]/10 blur-3xl` 局部光晕） | **需要新增实现** | 低透明度羊皮/石纹 WebP/SVG 表面叠加 |
| `GothicBackground` | 无 | **需要新增实现** | 顶部哥特拱窗/星界夜空分层背景资源（WebP/AVIF，禁止整图烘焙文字） |
| `MagicGlow` | 无（仅 Hero 局部光晕） | **需要新增实现** | 仅用于重点路线与激活焦点的可控星界发光 |
| `ArtworkOverlay` | `page.tsx` L228-231（主题卡片右下角低透明度 Lucide 水印） | **需要功能扩展** | 支持独立角色/道具插画遮罩与暗角融合 |

---

## 3. Basic Components 基础组件（20 项 · Sprint 02）

| Desktop V1.0 组件 | 现有对应实现 | 映射结论 | 说明 |
| :--- | :--- | :--- | :--- |
| `OrnateButton` | `src/components/ui/button.tsx`（`Button`：`default/secondary/outline/ghost`） | **需要样式重构** | 补充 `arcane`、`danger` 变体，26/32/36/44px 尺寸及金边雕花态 |
| `IconButton` | `passive-tree-canvas.tsx`、`back-to-top-button.tsx`（内联 `<button>`） | **需要新增实现** | 统一工具栏/关闭/缩放等 32px 方形图标按钮 |
| `Input` | `passive-tree-planner.tsx`、`items-directory.tsx`（原生 `<input>`） | **需要新增实现** | 统一 `#0B1016` 底色、聚焦金边、错误/禁用态封装 |
| `SearchInput` | `page.tsx` L164、`global-search.tsx`、`skills-directory.tsx`（分散原生 `<input>`） | **需要样式重构** | 统一 36–40px 搜索框组件（左搜索图标、清空按钮、快捷键提示） |
| `Select` | `passive-tree-planner.tsx`（职业起点 `<select>`） | **需要新增实现** | 自定义暗金下拉选择组件（含键盘导航） |
| `Checkbox` | 无独立 UI 组件（规划器内存在原生/按钮态） | **需要新增实现** | 路线显隐勾选框（支持路线色指示） |
| `Radio` | 无 | **需要新增实现** | 单选组基础原语（P1） |
| `GameTabs` | `home-article-tabs.tsx`（Tab bar）、`skills-directory.tsx`（切换按钮） | **需要样式重构** | 高 32px，选中态采用参考图青色/紫金渐变 + 底部高光 |
| `GameBadge` | `app-shell.tsx`（版本胶囊）、`page.tsx`、`home-article-tabs.tsx` | **需要样式重构** | 高 20–24px、圆角 3px、12px 字号统一徽章 |
| `Tag` | `home-article-tabs.tsx`、`skills-directory.tsx`、`items-directory.tsx` | **需要样式重构** | 统一样式与颜色语义的词条/BD 标签 |
| `OrnatePanel` | `ornament-primitives.tsx`（`OrnateNoticeBox`）、`.codex-surface` | **需要样式重构** | 支持 `plain / ornate / featured` 三变体 |
| `Tooltip` | `passive-tree-canvas.tsx`（`canvas-hover-tooltip` 自定义定位 `div`） | **需要新增实现** | 通用无障碍 Tooltip 原语 |
| `Dialog` | `skills-directory.tsx`、`items-directory.tsx`（手写 `fixed inset-0` 弹窗） | **需要样式重构** | 抽离通用无障碍 Dialog（焦点锁、Esc 关闭、暗金边框） |
| `Drawer` | `mechanics-directory.tsx`（移动端筛选抽屉） | **需要样式重构** | 通用 Drawer，供 `1024px` 收藏抽屉与移动端筛选复用 |
| `DropdownMenu` | 无 | **需要新增实现** | 规划器「导入/导出 ▾」、方案「⋮」更多菜单必需 |
| `Skeleton` | `passive-tree-planner.tsx`（文本加载标签） | **需要新增实现** | 面板与图鉴加载骨架屏 |
| `Toast` | `passive-tree-planner.tsx`（内联状态提示文字） | **需要新增实现** | 分享复制、保存方案、导入成功全局轻提示（P1） |
| `ScrollArea` | 原生滚动条 + `.no-scrollbar` | **需要新增实现** | 收藏列表与侧栏细暗金滚动容器 |
| `EmptyState` | `global-search.tsx` / `skills-directory.tsx`（各自手写空态） | **需要新增实现** | 统一空检索/无收藏空态组件（P1） |
| `ErrorState` | `passive-tree-planner.tsx`（`AlertTriangle` 告警块） | **需要新增实现** | 统一错误边界与无效 JSON 告警态（P1） |

---

## 4. Desktop Navigation PC 布局骨架（10 项 · Sprint 03）

| Desktop V1.0 组件 | 现有对应实现 | 映射结论 | 说明 |
| :--- | :--- | :--- | :--- |
| `DesktopAppShell` | `src/components/layout/app-shell.tsx` | **需要样式重构** `[冲突 C-02/C-05]` | 现有 `max-w-7xl` 居中且 224px 侧栏；桌面需支持全宽/宽屏工作台及 144px 紧凑侧栏 |
| `DesktopSidebar` | `app-shell.tsx` L61-95（`md:w-56` 侧栏） | **需要样式重构** `[冲突 C-03]` | 宽度改为 144px（或 1280 下 64px 紧凑），顶部配星盘徽记区（120px） |
| `SidebarNavItem` | `app-shell.tsx` L69-92（7 项横向图标+文字） | **需要样式重构** `[冲突 C-03]` | 参考图为居中/紧凑 52px 高、24px 图标、紫金激活渐变；导航条目差异待 C-03 裁决 |
| `BrandLogo` | `app-shell.tsx` L44-52（`P2` 徽章 + `POE2 Wiki`） | **需要样式重构** | 升级为 `流放之路 2 Wiki` + `Path of Exile 2 · 中文维基` 衬线标题组 |
| `DesktopHeader` | `app-shell.tsx` L42-57（`h-14` 顶栏） | **需要样式重构** | 高度升至 112px 哥特氛围顶栏（含品牌标题 + 中央全局搜索框） |
| `GlobalSearch` | `src/features/search/global-search.tsx` + `page.tsx` 搜索框 | **需要功能扩展** | 现有为独立 `/search` 页与首页 Hero 搜索框；需在 `DesktopHeader` 常驻 480–560px 搜索条并保留 MiniSearch 引擎 |
| `DesktopMain` | `app-shell.tsx` L97-99（`<main>`） | **需要样式重构** | 16px 内边距、12px 区块间距、取消 `1280px` 硬上限以适配 1920/2560px |
| `WorkspaceGrid` | `passive-tree-planner.tsx`（单栏/双栏响应布局） | **需要新增实现** | 4 区工作台网格：路线栏 220px + 自适应画布 + 路线分析 248px + 右侧收藏 264px |
| `ResizablePanel` | 无 | **需要新增实现** | 可选拖拽调整面板宽度容器（P1） |
| `DesktopFooter` | 无（仅公告栏版权一行文字） | **需要新增实现** | 统一页脚与 GGG 非商业声明（P1） |

---

## 5. Homepage 首页组件（10 项 · Sprint 04）

| Desktop V1.0 组件 | 现有对应实现 | 映射结论 | 说明 |
| :--- | :--- | :--- | :--- |
| `SeasonHeroBanner` | `src/app/page.tsx` L122-181（Hero 统计+搜索区） | **需要样式重构** `[冲突 C-03]` | 参考图为「当前赛季 · 星界观测赛季」横幅（144–180px 高、星界门插画、右侧 CTA） |
| `SeasonBadge` | `page.tsx` L130-135（官方导出核实徽章） | **需要样式重构** | 顶部「当前赛季」暗金角标 |
| `SeasonQuickLinks` | 无（现有为 8 宫格胶囊 `home-quick-nav`） | **需要新增实现** | 横幅底部 4 项竖线分隔文本直达链 |
| `DatabaseEntryGrid` | `page.tsx` L213-263（2×2 专题探索卡片） | **需要样式重构** | 改版为 3 列高 80–96px 入口矩阵（技能数据库 / 装备数据库 / 百科全书） |
| `DatabaseEntryCard` | `page.tsx` L224-259（文字卡片 + 右下水印） | **需要样式重构** | 左侧 30–35% 独立插画 + 右侧 22px 衬线标题与描述 |
| `FeaturedBuildBanner` | `page.tsx` L314-336（右侧热门直达列表） | **需要新增实现** `[冲突 C-04]` | 108–128px 横跨通栏「本期精选 BD」横幅（角色立绘 + 标签 + CTA） |
| `CharacterArtwork` | 无 | **需要新增实现** | 独立角色/技能插画展示组件（WebP + 渐变融合） |
| `BuildTagGroup` | `home-article-tabs.tsx` L125-128（文本 `#标签`） | **需要样式重构** | 胶囊式构筑标签组（`元素` / `法术` / `图腾` / `中高预算`） |
| `SectionHeader` | `ornament-primitives.tsx`（`SectionHeading`） | **需要样式重构** | 适配首页/工作台通用区块头 |
| `Homepage` 页面组装 | `src/app/page.tsx` + `src/features/home/home-article-tabs.tsx` | **需要功能扩展** `[冲突 C-02/C-03]` | 首页需在保留现有真实统计与百科入口同时，集成「工作台式天赋规划器 + 右侧收藏面板」 |

---

## 6. Passive Tree 天赋树渲染与规划系统（42 项 · Sprint 05）

| 分组 | Desktop V1.0 任务范围 | 现有对应实现 | 映射结论 | 说明 |
| :--- | :--- | :--- | :--- | :--- |
| 数据模型（`TREE-001..002`） | 节点模型、连接模型 | `src/domain/passive-tree/schema.ts`、`ascendancy.ts`、`data/passive-tree/poe2-1.0.0.json` | **可直接复用** | 已含 4,481 节点、5,181 边、1,430 轨道弧线及 Zod 校验 |
| 渲染引擎（`TREE-003`） | PixiJS 渲染容器 | `src/features/passive-tree/passive-tree-canvas.tsx`（Canvas 2D） | **存在技术冲突** `[冲突 C-01]` | `ADR-005` 已实测选定 Canvas 2D（60fps），PixiJS 未安装且与 `ADR-005` 冲突 |
| 节点/连线绘制（`TREE-004..005`） | `PassiveNode`、`PassiveConnection` | `passive-tree-canvas.tsx` + `canvas-edge-draw.ts` | **需要样式重构** | 现有已实现弧线/节点圆绘制，需按参考图尺寸（8–72px）与星界/路线发光样式升级 |
| 交互与性能（`TREE-006..010, 012`） | 缩放、拖动、选择、悬停提示、工具栏、性能优化 | `canvas-wheel-zoom.ts`、`canvas-label-layout.ts`、`passive-tree-canvas.tsx` | **需要功能扩展** | 滚轮锚点缩放/拖动/双击选择/悬停提示/防叠字/全屏均已实现；工具栏需改右侧悬浮 + `0.25–4x` 检查 |
| 小地图（`TREE-011`） | `MiniMap`（132×96px 缩略图） | `build-card-exporter.ts` 有离线缩略图绘制逻辑，画布内无实时小地图 | **需要新增实现** | 需在画布右下角增加 132×96px 实时视口定位小地图 |
| 方案管理与持久化（`PLAN-001..012`） | Header/Tabs/Actions/RouteSidebar/CRUD/显隐/JSON/持久化 | `passive-tree-planner.tsx`、`build-library.ts`、`export.ts`、`share-url.ts` | **需要功能扩展** | 现有已有保存/重命名/删除/JSON 导入导出/`localStorage`；缺多方案同画布 `RouteVisibilityToggle` 显隐与顶部 `PlannerHeader/Tabs` 布局 |
| 路线算法（`ALG-001..010`） | 图结构、BFS、Dijkstra、A*、多目标、权重、预算、差异、测试、基准 | `graph.ts`、`pathfinding.ts`、`planner.ts`、`compare.ts`、`tests/unit/*`、`scripts/benchmark-*.ts` | **多数可直接复用 / ALG-004 需确认** | `BFS`、`Dijkstra`、`Steiner MST 2-近似`、`Dreyfus-Wagner 精确 DP`、权重、预算、差异对比及 4,481 节点 `8.172ms` 基准均已实现；仅 **A* (`ALG-004`)** 需新增（如确实需要）或确认复用 Dijkstra |
| 路线分析与预算（`ANALYSIS-001..008`） | `RouteComparisonTable`、点数/共同/差异/收益对比、`BudgetOverview`、`CurrencyValue` | `compare.ts`（`comparePassiveRoutes`）+ `passive-tree-planner.tsx` 对比表格 | **需要功能扩展 / 需人工确认** `[冲突 C-04]` | `ANALYSIS-001..005` 已有核心对比算法，需按表格 UI 重构；`ANALYSIS-006..008` 造价与神圣石预算无数据源，须确认示例边界 |

---

## 7. Collection 收藏系统（8 项 · Sprint 05）

| Desktop V1.0 组件 | 现有对应实现 | 映射结论 | 说明 |
| :--- | :--- | :--- | :--- |
| `FavoritesPanel` / `FavoritesTabs` | 无独立全局收藏面板（仅规划器内有 `build-library`） | **需要新增实现** | 右侧 264px 独立滚动面板，含 `BD / 装备 / 天赋方案` 3 Tab |
| `FavoriteBuildItem` | `build-library.ts`（`SavedPassiveBuild`） | **需要功能扩展** | 扩展缩略图、标签（72–80px 高卡片）并接通全局收藏 store |
| `FavoriteEquipmentItem` | 无（仅 `/items` 图鉴列表） | **需要新增实现** | 装备收藏项与 `/items` 收藏触发联动 |
| `FavoritePassivePlanItem` | `build-library.ts` | **需要功能扩展** | 复用 `SavedPassiveBuild` 数据结构 |
| 添加/删除/本地持久化（`FAV-006..008`） | `build-library.ts`（`upsertSavedBuild`、`deleteSavedBuild`、`localStorage`） | **需要功能扩展** | 抽取统一 `favorites` store 持久化 BD、装备与天赋方案 |

---

## 8. 展示站与独立 QA（31 项 · Sprint 06–07）

| 阶段 | 任务范围 | 现有对应实现 | 映射结论 | 说明 |
| :--- | :--- | :--- | :--- | :--- |
| S06 展示站（`SHOW-001..013`） | `/design-system` 及 10 子页、Storybook、8 组 UI Kit | 无（`storybook` 未安装） | **需要新增实现** `[冲突 C-06]` | Storybook 依赖兼容性待确认 |
| S07 独立 QA（`QA-001..018`） | TS/ESLint/Unit/E2E/Build/截图/对比度/性能/数据真实性 | `package.json`、`ci.yml`、`tests/unit/*`（16 套）、`tests/e2e/*`（15 套） | **部分可复用基准脚本 / QA-004,006,010 需新增** | 不可将旧版通过结果直接复制到 Desktop V1.0 QA 任务 |
