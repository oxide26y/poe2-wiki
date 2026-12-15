# Web PC 响应式布局壳层与工作台网格规范（LAYOUT-001..010）

> 所属阶段：Sprint 03 · 适用基线：PoE2 Wiki Web Edition（Next.js 单代码库，同时覆盖 Web PC 与 Mobile Web；不开发独立桌面端 / Electron，见 [ADR-007](../adr/ADR-007-desktop-v1-architecture-alignment.md) 决策 C）

## 1. 概述与架构定位

本规范定义 `src/design-system/layout/` 下的 10 个核心布局组件（`LAYOUT-001`–`LAYOUT-010`），用于在保留 PoE2 Wiki 全部 **7 个真实 Web 路由**（`/`、`/search`、`/mechanics`、`/classes`、`/skills`、`/items`、`/passive-tree`）及 `< 768px` 移动端底部导航的前提下，为 Web PC 端（`1024px`–`2560px+`）提供暗黑奇幻 × 古典流金风格的星盘工作台壳层。

- **隔离验证策略**：Sprint 03 通过 `/design-system/sprint-03` 隔离预览页完成全部 6 视口回归验收，**不直接改动现网 `src/components/layout/app-shell.tsx` 与 `src/app/page.tsx`**。
- **Token 约束**：严格引用 `--ds-*` 语义变量（`--ds-bg-base`、`--ds-bg-sidebar`、`--ds-gold-primary`、`--ds-sidebar-width`、`--ds-header-height` 等），禁用 Vaal Codex v1.4 旧版硬编码色值（`#111112`、`#1e1e24`、`#d3bc8e`）。

## 2. 组件清单与规范矩阵

| ID | 组件名 | 文件 | 职责与核心尺寸 | 关键 Props / 状态 |
| :--- | :--- | :--- | :--- | :--- |
| `LAYOUT-001` | `DesktopAppShell` | `desktop-app-shell.tsx` | 全站响应式 Web 外壳（Skip Link + 左侧栏 + 顶栏 + 主舞台 + 页脚 + `<768px` 7 路由底栏） | `activeHref`, `compactSidebar`, `onCompactSidebarChange`, `onNavigate`, `contained`, `maxWidth` |
| `LAYOUT-002` | `DesktopSidebar` | `desktop-sidebar.tsx` | Web PC 左侧主导航栏（`>=768px` 展示，展开 `144px` / 紧凑 `64px`，保留全部 7 路由） | `items` (`WEB_NAV_ITEMS`), `activeHref`, `compact`, `onCompactChange`, `contained` |
| `LAYOUT-003` | `SidebarNavItem` | `sidebar-nav-item.tsx` | 侧栏导航条目（含流金菱形/左竖条激活态与紧凑态 Tooltip） | `item`, `active`, `compact`, `onNavigate` |
| `LAYOUT-004` | `BrandLogo` | `brand-logo.tsx` | PoE2 Wiki 徽章与双语标题锁排（复刻 `AstralEmblem`） | `href`, `compact`, `showSubtitle` |
| `LAYOUT-005` | `DesktopHeader` | `desktop-header.tsx` | `112px` 哥特式顶部氛围横幅（`GothicBackground` + `ArtworkOverlay` + 标题 + `GlobalSearch` + 操作槽） | `title`, `subtitle`, `eyebrow`, `badgeText`, `showSearch`, `searchProps`, `actions` |
| `LAYOUT-006` | `GlobalSearch` | `global-search.tsx` | 头部全局搜索栏（封装 `SearchInput` `lg`，默认跳转 `/search?q=` 或受控 `onSearch`） | `value`, `defaultValue`, `onValueChange`, `onSearch`, `actionPath`, `loading` |
| `LAYOUT-007` | `DesktopMain` | `desktop-main.tsx` | 主舞台弹性内容区（`min-w-0 flex-1 overflow-x-clip`，最大支持 `2560px`） | `id`, `maxWidth` (`fluid`/`2560`/`1920`/`1440`), `padded` |
| `LAYOUT-008` | `WorkspaceGrid` | `workspace-grid.tsx` | 四区工作台网格：路线栏（`200–220px`）+ 中央主区 + 分析区（`248px`）+ 收藏栏（`>=1280px` 内联 `264px` / `<1280px` `Drawer`） | `routeSidebar`, `analysisPanel`, `resizableAnalysis`, `favoritesPanel`, `favoritesOpen` |
| `LAYOUT-009` | `ResizablePanel` | `resizable-panel.tsx` | 可拖拽及键盘调节宽度的工作台侧栏（`role="separator"`，`ArrowLeft`/`ArrowRight`/`Home`/`End`） | `width`, `defaultWidth`, `minWidth`, `maxWidth`, `edge`, `onWidthChange` |
| `LAYOUT-010` | `DesktopFooter` | `desktop-footer.tsx` | Web PC 底部信息栏（`MetalDivider`、7 路由快捷链接、版本徽标与 GGG 非官方版权声明） | `items`, `versionLabel`, `disclaimer`, `onNavigate` |

## 3. 7 个真实 Web 路由契约（`WEB_NAV_ITEMS`）

依据 [ADR-007](../adr/ADR-007-desktop-v1-architecture-alignment.md) 决策 C，`DesktopSidebar`、`DesktopFooter` 与 `<768px` 移动端底部导航共享同一权威数组 `WEB_NAV_ITEMS`（位于 `nav-items.ts`）：

1. `/` — **首页**（Web 工作台与核心资料入口）
2. `/search` — **搜索**（全站模糊检索技能、装备、天赋与机制）
3. `/mechanics` — **机制**（伤害计算、防御层、异常与终局规则）
4. `/classes` — **职业**（基础职业与升华分支路线总览）
5. `/skills` — **技能**（主动技能、辅助宝石与标签检索）
6. `/items` — **装备**（基底、传奇装备与词缀范围）
7. `/passive-tree` — **天赋树**（交互式天赋画布与最优路径规划）

## 4. 多视口响应式策略

| 视口断点 | 侧栏 (`LAYOUT-002`) | 顶栏 (`LAYOUT-005`) | 工作台 (`LAYOUT-008`) | 移动端底栏 (`LAYOUT-001`) |
| :--- | :--- | :--- | :--- | :--- |
| `>= 1280px` (`1280×800`, `1440×1024`, `1920×1080`, `2560×1440`) | 显示（`144px` / 可收起 `64px`） | `112px` 单行展示标题与 `GlobalSearch` | 4 列全开：路线栏 + 中央画布 + 可调分析区 + `264px` 收藏栏 | 隐藏 (`md:hidden`) |
| `1024px – 1279px` (`1024×768`) | 显示（`144px` / 可收起 `64px`） | `112px` 展示标题与 `GlobalSearch` | 路线栏 (`200px`) + 画布 + 分析区；收藏栏自动折叠为右上按钮 + `Drawer` | 隐藏 (`md:hidden`) |
| `768px – 1023px` (`768×1024`) | 显示（推荐默认收起或标准态） | `112px` 紧凑排版 | 纵向堆叠路线栏、画布与分析区，收藏栏经 `Drawer` 打开 | 隐藏 (`md:hidden`) |
| `< 768px` (`390×844`, `360×800`) | 隐藏 (`hidden md:flex`) | `76px+` 显示移动徽标与换行 `GlobalSearch` | 单列纵向流式堆叠，零横向溢出 (`scrollWidth <= clientWidth`) | 显示 7 格底部固定/粘性导航 |

## 5. 无障碍与交互验收要点

- **Skip Link**：`DesktopAppShell` 首节点提供 `"跳到主内容"`，聚焦时以流金描边浮现并直达 `#main-content`。
- **键盘导航**：
  - `SidebarNavItem` 与底部导航使用真实 `<Link href>`，激活项标记 `aria-current="page"`。
  - `ResizablePanel` 的拖拽条实现 `role="separator"`、`aria-orientation="vertical"`、`aria-valuenow/min/max`，支持 `ArrowLeft` / `ArrowRight`（±12px）、`Shift + Arrow`（±32px）、`Home` / `End`。
  - `< 1280px` 下打开 `WorkspaceGrid` 的 `Drawer` 支持 `Escape` 关闭与焦点回归。
