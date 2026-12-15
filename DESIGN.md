# PoE2 Wiki Desktop Design System V1.0（设计系统治理总纲）

> **任务 ID**：`INIT-011` · **状态**：Sprint 00 基线已建立（目标设计规范待 Sprint 01 实施）  
> **视觉基准**：[desktop-home-reference.jpeg](references/desktop-home-reference.jpeg)  
> **现有生产样式基线**：[src/app/globals.css](src/app/globals.css) 与 [docs/design/DESIGN-SPEC.md](docs/design/DESIGN-SPEC.md)（Vaal Codex Dark-Gold v1.4+）  
> **架构与规范映射**：[组件映射表](docs/design/COMPONENT-MAPPING.md) · [设计/架构冲突报告](docs/design/CONFLICT-REPORT.md) · [ADR-007](docs/adr/ADR-007-desktop-v1-architecture-alignment.md)

---

## 1. 视觉方向与核心原则

Desktop V1.0 以 [desktop-home-reference.jpeg](references/desktop-home-reference.jpeg) 为唯一 PC 视觉基准，定位为**暗黑幻想（Dark Fantasy）× 古典暗金（Classical Antique Gold）× 星界魔法（Astral Magic）× 哥特建筑（Gothic Architecture）× 高密度工具工作台**。

### 硬性约束

1. **禁止整张参考图作为网页背景**：所有哥特建筑、星盘图腾、角色与物品插画必须拆分为独立 SVG / WebP / AVIF 资源（`public/assets/`），文字、边框与交互控件必须由真实 DOM / CSS / Canvas 独立渲染。
2. **PC 与 Mobile 共享基础语义 Token**：核心背景、金边、文字对比度与语义色通过 CSS Variables 统一管理，移动端保留既有防溢出与触控热区规范（`>= 44px` 主热区，`360px` / `390px` 零横向溢出）。
3. **仅重点路线与焦点使用发光**：克制使用星界紫/青发光效果，确保高密度表格与长文百科的对比度和耐读性。
4. **真实数据与示例数据边界**：未接入真实物价或赛季专题前，预算/通货估算与演示榜单必须显式标记 `isSample: true` 与「示例数据」标识，禁止编造数值。

---

## 2. Desktop V1.0 Design Tokens（目标规范，Sprint 01 落地）

> 说明：以下 Token 源自 Google Drive《POE2-Desktop-Design-System.md》（2026-12-15 设计草案）。当前仓库运行态仍使用 `src/app/globals.css` 中的 Vaal Codex Dark-Gold v1.4+ Token，两者差异与迁移方案见 [CONFLICT-REPORT.md](docs/design/CONFLICT-REPORT.md)（C-02）。

### 2.1 色彩 Token

| 分组       | Token              | 目标值    | 现行 `globals.css` 对应     | 用途                           |
| :--------- | :----------------- | :-------- | :-------------------------- | :----------------------------- |
| 背景层级   | `--bg-base`        | `#080B10` | `--surface-canvas: #111112` | 页面最底层深邃夜空画布         |
| 背景层级   | `--bg-sidebar`     | `#0C1016` | `#141418/70`（硬编码）      | 左侧导航栏背景                 |
| 背景层级   | `--bg-panel`       | `#10151C` | `--surface-p1: #17171c`     | 一级面板、顶栏、工作台容器     |
| 背景层级   | `--bg-card`        | `#151B23` | `--surface-p2: #1e1e24`     | 二级内容卡片、条目底板         |
| 背景层级   | `--bg-elevated`    | `#1C222B` | `--border: #2b2c35`（混用） | 浮层、弹窗、下拉菜单           |
| 背景层级   | `--bg-input`       | `#0B1016` | `#111112/90`（硬编码）      | 输入框与搜索框底色             |
| 背景层级   | `--bg-hover`       | `#242B34` | `--surface-p3: #242630`     | 悬浮态表面                     |
| 金属与文字 | `--gold-primary`   | `#D4B780` | `--gold-accent: #d3bc8e`    | 主强调暗金、主按钮、激活下划线 |
| 金属与文字 | `--gold-bright`    | `#F0D8A4` | `--gold-bright: #e6d2aa`    | 高亮标题、激活文本             |
| 金属与文字 | `--gold-muted`     | `#A48B61` | —（新增）                   | 辅助图标、次要金色标签         |
| 金属与文字 | `--gold-border`    | `#786044` | `--gold-bronze: #684d2f`    | 金属描边、雕花框外框           |
| 金属与文字 | `--gold-dark`      | `#453727` | `#2b2417`（硬编码）         | 深铜底色、徽章底板             |
| 金属与文字 | `--text-primary`   | `#E8E1D5` | `--foreground: #f4f4f5`     | 主标题与正文（羊皮暖白）       |
| 金属与文字 | `--text-secondary` | `#B4B0A8` | `zinc-300 / zinc-400`       | 次要描述与辅助文案             |
| 金属与文字 | `--text-muted`     | `#8B9097` | `zinc-500`                  | 占位符与弱提示文本             |
| 边框       | `--border-default` | `#35383D` | `#2b2c35`                   | 常规边框                       |
| 边框       | `--border-subtle`  | `#242932` | `rgba(255,255,255,0.08)`    | 精细分割线                     |
| 星界与路线 | `--arcane-purple`  | `#9860D9` | `#a855f7`（mastery）        | 星界魔法光晕、赛季/选中渐变    |
| 星界与路线 | `--arcane-blue`    | `#637CE8` | —（新增）                   | 星界星盘渐变辅色               |
| 星界与路线 | `--route-a`        | `#61D8D6` | `#2dd4bf / #38bdf8`         | 规划方案 A 路线与表格对比色    |
| 星界与路线 | `--route-b`        | `#B879ED` | `#a855f7`（局部）           | 规划方案 B 路线与表格对比色    |
| 星界与路线 | `--route-c`        | `#E1AD63` | `#f59e0b`                   | 规划方案 C 路线                |
| 星界与路线 | `--route-d`        | `#76B981` | `#34d399`                   | 规划方案 D 路线                |
| 语义状态   | `--success`        | `#A6C66B` | `emerald-300 / #10b981`     | 校验通过、起点节点             |
| 语义状态   | `--warning`        | `#D7AC61` | `amber-300`                 | 警告、超预算提示               |
| 语义状态   | `--danger`         | `#CF6666` | `rose-400 / red-500`        | 错误、不可达、危险操作         |

### 2.2 字体、字号、间距、圆角与断点

- **字体家族**：
  - 标题：`Noto Serif SC`, `Cinzel`, serif
  - 正文：`Noto Sans SC`, `Inter`, sans-serif
  - 数值与节点统计：`JetBrains Mono`, monospace（配合 `tabular-nums`）
- **字号阶梯（字号 / 行高 px）**：
  - `display`: `36 / 48` · `hero`: `34 / 44` · `page`: `28 / 38` · `section`: `22 / 30` · `card`: `20 / 28` · `panel`: `16 / 24` · `body`: `14 / 22` · `small`: `13 / 20` · `caption`: `12 / 18`
- **间距阶梯**：`4 / 8 / 12 / 16 / 20 / 24 / 32 / 48 px`
- **圆角阶梯**：`2 / 4 / 6 px`（边框统一 `1px`）
- **桌面响应式断点**：
  - `>= 2560px`：扩大中央画布工作区
  - `1920–2559px`：完整三栏工作台（左导航 144px + 路线栏 220px + 自适应画布 + 路线分析 248px + 右侧收藏栏 264px）
  - `1440–1919px`：标准三栏桌面布局
  - `1280–1439px`：压缩导航与辅助面板宽度
  - `1024–1279px`：收藏面板收敛为抽屉（Drawer）
  - `768–1023px`：分析面板收敛为浮层
  - `< 768px`：移动端单列布局 + 底部导航（沿用现有移动优先规范）

---

## 3. UI Kit 八组体系与统一组件规范模板

Desktop V1.0 组件库与 `/design-system`（`SHOW-001..013`）按以下八组组织：

1. **Foundations**：Colors、Typography、Spacing、Radius、Borders、Shadows、Motion、Breakpoints、Game Colors
2. **Ornamental System**：`OrnateFrame`、`CornerOrnament`、`MetalDivider`、`AstralEmblem`、`SurfaceTexture`、`GothicBackground`、`MagicGlow`、`ArtworkOverlay`
3. **Basic Components**：`OrnateButton`、`IconButton`、`Input`、`SearchInput`、`Select`、`Checkbox`、`Radio`、`GameTabs`、`GameBadge`、`Tag`、`OrnatePanel`、`Tooltip`、`Dialog`、`Drawer`、`DropdownMenu`、`Skeleton`、`Toast`、`ScrollArea`、`EmptyState`、`ErrorState`
4. **Desktop Navigation**：`DesktopAppShell`、`DesktopSidebar`、`SidebarNavItem`、`BrandLogo`、`DesktopHeader`、`GlobalSearch`、`DesktopMain`、`WorkspaceGrid`、`ResizablePanel`、`DesktopFooter`
5. **Homepage Components**：`SeasonHeroBanner`、`SeasonBadge`、`SeasonQuickLinks`、`DatabaseEntryGrid`、`DatabaseEntryCard`、`FeaturedBuildBanner`、`CharacterArtwork`、`BuildTagGroup`、`SectionHeader`
6. **Passive Tree System**：`PassiveTreeCanvas`、`PassiveNode`、`PassiveConnection`、`PassiveTooltip`、`CanvasToolbar`、`MiniMap`
7. **Data & Workspace**：`PassivePlanner`、`PlannerHeader`、`PlannerTabs`、`PlannerActions`、`RouteSidebar`、`RoutePlanCard`、`RouteVisibilityToggle`、`RouteComparisonTable`、`BudgetOverview`、`CurrencyValue`
8. **Collection System**：`FavoritesPanel`、`FavoritesTabs`、`FavoriteBuildItem`、`FavoriteEquipmentItem`、`FavoritePassivePlanItem`

每个新增或重构组件文档须遵循 14 段统一规范模板（`Component ID`、`Purpose`、`Anatomy`、`Design Tokens`、`Variants`、`Sizes`、`States`、`TypeScript Props`、`Interaction`、`Responsive`、`Accessibility`、`Usage`、`Do & Don't`、`Acceptance Criteria`），详见 [docs/agents/README.md](docs/agents/README.md)。

---

## 4. 开发阶段与门禁索引

| Sprint | 范围                                | 负责 Agent | 关键交付与文档                                                                             |
| :----- | :---------------------------------- | :--------- | :----------------------------------------------------------------------------------------- |
| S00    | 工程审计、映射、基线、规范          | 00         | [reports/sprint-00/S00-DEVELOPMENT-REPORT.md](reports/sprint-00/S00-DEVELOPMENT-REPORT.md) |
| S01    | Design Tokens 与 8 个装饰原语       | 01, 02     | `DESIGN-TOKENS.md`、`DECORATIONS.md`                                                       |
| S02    | 20 个基础组件（含状态与单测）       | 03         | `UI-COMPONENTS.md`                                                                         |
| S03    | PC 布局壳层与多视口适配             | 04         | `DESKTOP-LAYOUT.md`                                                                        |
| S04    | PC 首页门户与独立视觉资源           | 05         | `HOME-COMPONENTS.md`                                                                       |
| S05    | 天赋规划器、算法集成与收藏          | 06         | `GAME-COMPONENTS.md`                                                                       |
| S06    | `/design-system` 展示站与 Storybook | 00, 03     | `/design-system/*`、`.storybook`                                                           |
| S07    | 独立 QA 回归与视觉对比验收          | 07, 00     | `DESIGN-QA.md`                                                                             |
