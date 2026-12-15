# PoE2 Wiki Desktop V1.0 — Sprint 00 152 项任务映射报告

> **数据源**：Google Sheets《POE2 Wiki · 开发进度总表》→「02 任务数据库」（第 26–177 行，共 **152** 项 `Desktop V1.0` 任务）  
> **红线原则**：
>
> 1. 严禁因新开发计划存在同名任务而重复实现已有功能。
> 2. 严禁将旧 24 项任务（`W01`–`G04`）的验收结果直接复制到新 Desktop V1.0 任务。
> 3. 冲突项标明对应冲突编号（`C-01`–`C-07`），详见 [CONFLICT-REPORT.md](../../docs/design/CONFLICT-REPORT.md)。

---

## 1. 映射分类汇总（总计 152 项）

| 分类             |    数量 |       占比 | 定义与后续处理策略                                                    |
| :--------------- | ------: | ---------: | :-------------------------------------------------------------------- |
| **可直接复用**   |  **31** |      20.4% | 现有工程已具备完整实现与校验/算法能力，仅需复用或按新规划重新核验     |
| **需要样式重构** |  **29** |      19.1% | 已有功能组件或布局载体，需按 Desktop V1.0 Tokens / 装饰规范改造视觉层 |
| **需要功能扩展** |  **21** |      13.8% | 已有基础骨架或领域能力，需在保持兼容性前提下增补 Desktop V1.0 功能    |
| **需要新增实现** |  **57** |      37.5% | 仓库当前尚未实现的全新设计变量、装饰原语、UI 组件、展示站或测试       |
| **存在技术冲突** |   **8** |       5.3% | 与现行已验证 ADR、Token 体系、路由架构或技术栈存在冲突，待人工裁决    |
| **需要人工确认** |   **6** |       3.9% | 涉及缺失真实数据（赛季/精选 BD/市价造价）或可选算法边界，需人工定夺   |
| **合计**         | **152** | **100.0%** | 与「02 任务数据库」Desktop V1.0 任务总量完全一致                      |

---

## 2. 全量 152 项任务逐项映射明细

| Task ID        | 任务名称                  | 阶段        | 优先级 | 分类         | 现有对应文件 / 能力                                          | 复用 / 差异 / 冲突说明                                                      |
| :------------- | :------------------------ | :---------- | :----- | :----------- | :----------------------------------------------------------- | :-------------------------------------------------------------------------- |
| `INIT-001`     | 检查现有项目及 Git 仓库   | Desktop S00 | P0     | 可直接复用   | Git 仓库（`main @ 20571b9`）                                 | S00 已完成审计并保护未提交改动                                              |
| `INIT-002`     | 核查 Next.js + TypeScript | Desktop S00 | P0     | 可直接复用   | `package.json`、`tsconfig.json`                              | `next@^16.5.1` + `typescript@^6.0.3` 已就绪                                 |
| `INIT-003`     | 核查 Tailwind CSS         | Desktop S00 | P0     | 可直接复用   | `postcss.config.mjs`、`src/app/globals.css`                  | `tailwindcss@^4.3.5` 已配置                                                 |
| `INIT-004`     | 核查 shadcn/ui            | Desktop S00 | P0     | 可直接复用   | `components.json`、`src/components/ui/button.tsx`            | `new-york` + `lucide` 已配置                                                |
| `INIT-005`     | 配置 ESLint、Prettier     | Desktop S00 | P0     | 可直接复用   | `eslint.config.mjs`、`.prettierrc`、`.prettierignore`        | 保留用户对 `crawl-output` 忽略改动并校验通过                                |
| `INIT-006`     | 配置 Storybook            | Desktop S00 | P0     | 存在技术冲突 | 未安装                                                       | 需人工批准引入依赖并测 React 19/Next 16/TS 6 兼容（`C-06`）                 |
| `INIT-007`     | 配置 Vitest               | Desktop S00 | P0     | 可直接复用   | `vitest.config.ts`、`tests/unit/*.test.ts`                   | 16 套单测配置就绪                                                           |
| `INIT-008`     | 配置 Playwright           | Desktop S00 | P0     | 需要功能扩展 | `playwright.config.ts`、`tests/e2e/*.spec.ts`                | 现有 5 视口；需后续扩展 `1920/2560/1024/1440×1024`（`C-07`）                |
| `INIT-009`     | 建立组件目录结构          | Desktop S00 | P0     | 存在技术冲突 | `src/features/*` vs `src/design-system/*`                    | 目录并存/迁移边界待审批（`C-05`、`ADR-007`）                                |
| `INIT-010`     | 建立 AGENTS.md            | Desktop S00 | P0     | 需要功能扩展 | `AGENTS.md`、`docs/agents/*`                                 | S00 已在现有 V2.0 `AGENTS.md` 增量补充 Desktop V1.0 规范                    |
| `INIT-011`     | 建立 DESIGN.md            | Desktop S00 | P0     | 需要新增实现 | `docs/design/DESIGN-SPEC.md`                                 | S00 已新建根目录 `DESIGN.md` 与映射/冲突文档                                |
| `INIT-012`     | 配置 GitHub Actions       | Desktop S00 | P1     | 需要功能扩展 | `.github/workflows/ci.yml`                                   | 现有完整 CI；Storybook 构建待 `INIT-006` 确认后增补                         |
| `TOKEN-001`    | colors.css                | Desktop S01 | P0     | 存在技术冲突 | `src/app/globals.css`                                        | Vaal Codex `#111112/#d3bc8e` 与 Desktop `#080B10/#D4B780` 冲突（`C-02`）    |
| `TOKEN-002`    | typography.css            | Desktop S01 | P0     | 需要新增实现 | `src/app/layout.tsx`（系统默认字体）                         | 需配置 `Noto Serif SC`、`Cinzel`、`Noto Sans SC`、`Inter`、`JetBrains Mono` |
| `TOKEN-003`    | spacing.css               | Desktop S01 | P0     | 需要新增实现 | Tailwind 默认间距                                            | 显式定义 `4/8/12/16/20/24/32/48px` 变量                                     |
| `TOKEN-004`    | radius.css                | Desktop S01 | P0     | 需要样式重构 | `globals.css` / 现有 `rounded-xl/2xl`                        | 需收敛为 `2/4/6px` 阶梯并评估与现有卡片兼容性（`C-02`）                     |
| `TOKEN-005`    | borders.css               | Desktop S01 | P0     | 需要样式重构 | `globals.css`（`--border`、`--line-subtle`）                 | 对齐 `#35383D` / `#242932` / `#786044`                                      |
| `TOKEN-006`    | shadows.css               | Desktop S01 | P0     | 需要新增实现 | `.codex-ornate-box` 内联阴影                                 | 抽离层次阴影与暗金聚焦发光变量                                              |
| `TOKEN-007`    | motion.css                | Desktop S01 | P0     | 需要新增实现 | Tailwind `transition-*`                                      | 统一动效时长、缓动与 `reduced-motion`                                       |
| `TOKEN-008`    | breakpoints.css           | Desktop S01 | P0     | 需要功能扩展 | Tailwind 默认断点                                            | 增补 `1024/1280/1440/1920/2560` 语义断点映射                                |
| `TOKEN-009`    | game-colors.css           | Desktop S01 | P0     | 需要功能扩展 | `passive-tree-canvas.tsx`（`NODE_COLORS`）                   | 统一 `route-a/b/c/d`、`arcane-purple/blue` 与稀有度色                       |
| `TOKEN-010`    | dark-fantasy.css          | Desktop S01 | P0     | 需要样式重构 | `.codex-surface`、`.codex-card`                              | 升级为暗黑幻想表面与金属切角样式集                                          |
| `TOKEN-011`    | DESIGN-TOKENS.md          | Desktop S01 | P0     | 需要新增实现 | `docs/design/DESIGN-SPEC.md`                                 | 独立编写 Desktop V1.0 Tokens 规范文档                                       |
| `DEC-001`      | OrnateFrame               | Desktop S01 | P0     | 需要样式重构 | `ornament-primitives.tsx`（`OrnateNoticeBox`）               | 从单用途公告框抽离为通用雕花边框原语                                        |
| `DEC-002`      | CornerOrnament            | Desktop S01 | P0     | 需要样式重构 | `ornament-primitives.tsx` L22-37                             | 从 2×2 CSS border 升级为精细 SVG 古典切角                                   |
| `DEC-003`      | MetalDivider              | Desktop S01 | P0     | 需要新增实现 | 无（仅普通 `border-b`）                                      | 新增带中心菱形/星芒 SVG 金属分割线                                          |
| `DEC-004`      | AstralEmblem              | Desktop S01 | P0     | 需要新增实现 | `app-shell.tsx`（`P2` 金徽章）                               | 新增左侧栏顶部星盘徽记 SVG                                                  |
| `DEC-005`      | SurfaceTexture            | Desktop S01 | P0     | 需要新增实现 | 无                                                           | 新增可叠加低透明石纹/羊皮纹理层                                             |
| `DEC-006`      | GothicBackground          | Desktop S01 | P0     | 需要新增实现 | 无                                                           | 新增分层哥特拱窗/星界夜空背景（禁整图烘焙）                                 |
| `DEC-007`      | MagicGlow                 | Desktop S01 | P1     | 需要新增实现 | `page.tsx` 局部 `blur-3xl`                                   | 封装受控星界紫/青发光原语（仅重点使用）                                     |
| `DEC-008`      | ArtworkOverlay            | Desktop S01 | P0     | 需要功能扩展 | `page.tsx` 卡片右下角低透水印                                | 扩展为独立角色/数据库插画暗角叠层组件                                       |
| `UI-001`       | OrnateButton              | Desktop S02 | P0     | 需要样式重构 | `src/components/ui/button.tsx`                               | 增补 `arcane/danger` 变体与 `26/32/36/44px` 尺寸                            |
| `UI-002`       | IconButton                | Desktop S02 | P0     | 需要新增实现 | 各处内联 `<button>`                                          | 统一 `32px` 方形暗金图标按钮                                                |
| `UI-003`       | Input                     | Desktop S02 | P0     | 需要新增实现 | 原生 `<input>`                                               | 统一 `#0B1016` 底色、金边聚焦与校验态                                       |
| `UI-004`       | SearchInput               | Desktop S02 | P0     | 需要样式重构 | `page.tsx`、`global-search.tsx` 等                           | 收拢分散搜索输入为统一组件                                                  |
| `UI-005`       | Select                    | Desktop S02 | P0     | 需要新增实现 | `passive-tree-planner.tsx` 原生 `<select>`                   | 替换为无障碍暗金下拉选择器                                                  |
| `UI-006`       | Checkbox                  | Desktop S02 | P0     | 需要新增实现 | 无                                                           | 路线显隐勾选框（支持路线颜色指示）                                          |
| `UI-007`       | Radio                     | Desktop S02 | P1     | 需要新增实现 | 无                                                           | 通用单选原语                                                                |
| `UI-008`       | GameTabs                  | Desktop S02 | P0     | 需要样式重构 | `home-article-tabs.tsx`、`skills-directory.tsx`              | 统一 32px 高、青/金选中渐变 Tab                                             |
| `UI-009`       | GameBadge                 | Desktop S02 | P0     | 需要样式重构 | `app-shell.tsx` 版本胶囊等                                   | 统一 20–24px 高、3px 圆角游戏徽章                                           |
| `UI-010`       | Tag                       | Desktop S02 | P0     | 需要样式重构 | 词条/技能 `#标签`                                            | 统一标签胶囊组件                                                            |
| `UI-011`       | OrnatePanel               | Desktop S02 | P0     | 需要样式重构 | `OrnateNoticeBox`、`.codex-surface`                          | 统一支持 `plain/ornate/featured` 面板容器                                   |
| `UI-012`       | Tooltip                   | Desktop S02 | P0     | 需要新增实现 | `canvas-hover-tooltip` 自定义层                              | 抽离通用无障碍悬停提示                                                      |
| `UI-013`       | Dialog                    | Desktop S02 | P0     | 需要样式重构 | `skills/items-directory.tsx` 手写弹窗                        | 抽离通用 Dialog（焦点陷阱 + Esc）                                           |
| `UI-014`       | Drawer                    | Desktop S02 | P1     | 需要样式重构 | `mechanics-directory.tsx` 移动端抽屉                         | 抽离通用 Drawer（复用至 1024px 收藏抽屉）                                   |
| `UI-015`       | DropdownMenu              | Desktop S02 | P0     | 需要新增实现 | 无                                                           | 规划器「导入/导出 ▾」「⋮」菜单                                              |
| `UI-016`       | Skeleton                  | Desktop S02 | P0     | 需要新增实现 | 文本占位                                                     | 统一暗金骨架屏                                                              |
| `UI-017`       | Toast                     | Desktop S02 | P1     | 需要新增实现 | 内联提示文本                                                 | 复制链接、保存收藏全局轻提示                                                |
| `UI-018`       | ScrollArea                | Desktop S02 | P0     | 需要新增实现 | `.no-scrollbar`                                              | 自定义暗金细滚动条容器                                                      |
| `UI-019`       | EmptyState                | Desktop S02 | P1     | 需要新增实现 | 各页面手写空态                                               | 统一空结果/空收藏组件                                                       |
| `UI-020`       | ErrorState                | Desktop S02 | P1     | 需要新增实现 | `AlertTriangle` 内联错误框                                   | 统一错误告警组件                                                            |
| `LAYOUT-001`   | DesktopAppShell           | Desktop S03 | P0     | 需要样式重构 | `src/components/layout/app-shell.tsx`                        | 放开 `max-w-7xl` 限制，支撑 1440/1920/2560 工作台                           |
| `LAYOUT-002`   | DesktopSidebar            | Desktop S03 | P0     | 存在技术冲突 | `app-shell.tsx`（7 路由，宽 224px）                          | 7 路由 vs 6 项、224px vs 144px 须裁决（`C-03`）                             |
| `LAYOUT-003`   | SidebarNavItem            | Desktop S03 | P0     | 需要样式重构 | `app-shell.tsx` 导航项                                       | 改为 52px 高、24px 图标与紫金激活渐变                                       |
| `LAYOUT-004`   | BrandLogo                 | Desktop S03 | P0     | 需要样式重构 | `app-shell.tsx` L44-52                                       | 升级为 `流放之路 2 Wiki` 衬线标题组                                         |
| `LAYOUT-005`   | DesktopHeader             | Desktop S03 | P0     | 需要样式重构 | `app-shell.tsx` L42-57（`h-14`）                             | 升级为 112px 哥特氛围顶栏                                                   |
| `LAYOUT-006`   | GlobalSearch              | Desktop S03 | P0     | 需要功能扩展 | `src/features/search/global-search.tsx`                      | 复用 MiniSearch，在顶栏常驻 480–560px 搜索栏                                |
| `LAYOUT-007`   | DesktopMain               | Desktop S03 | P0     | 需要样式重构 | `app-shell.tsx` `<main>`                                     | 对齐 16px 内边距与 12px 区块间距                                            |
| `LAYOUT-008`   | WorkspaceGrid             | Desktop S03 | P0     | 需要新增实现 | `passive-tree-planner.tsx` 栅格                              | 新增四栏响应式工作台网格与断点降级                                          |
| `LAYOUT-009`   | ResizablePanel            | Desktop S03 | P1     | 需要新增实现 | 无                                                           | 新增可拖拽调整宽度工作台面板                                                |
| `LAYOUT-010`   | DesktopFooter             | Desktop S03 | P1     | 需要新增实现 | 公告栏版权文字                                               | 新增统一底部版权与 GGG 非商业声明页脚                                       |
| `HOME-001`     | SeasonHeroBanner          | Desktop S04 | P0     | 需要人工确认 | `page.tsx` Hero 区                                           | 仓库无「星界观测赛季」真数据，需确认内容口径（`C-03`）                      |
| `HOME-002`     | SeasonBadge               | Desktop S04 | P0     | 需要样式重构 | `page.tsx` L130-135                                          | 调整为「当前赛季」暗金角标                                                  |
| `HOME-003`     | SeasonQuickLinks          | Desktop S04 | P0     | 需要新增实现 | 无                                                           | 赛季横幅底部分隔链接条                                                      |
| `HOME-004`     | DatabaseEntryGrid         | Desktop S04 | P0     | 需要样式重构 | `page.tsx` `home-topic-grid`（2×2）                          | 改为 3 列数据库入口矩阵（技能/装备/百科）                                   |
| `HOME-005`     | DatabaseEntryCard         | Desktop S04 | P0     | 需要样式重构 | `page.tsx` L224-259                                          | 改为左侧 30–35% 插画 + 右侧标题描述                                         |
| `HOME-006`     | FeaturedBuildBanner       | Desktop S04 | P0     | 需要人工确认 | `page.tsx` `home-hot-links`                                  | 仓库无精选 BD 榜单/造价数据源（`C-03/C-04`）                                |
| `HOME-007`     | CharacterArtwork          | Desktop S04 | P0     | 需要新增实现 | 无                                                           | 新增角色立绘展示与边缘融合组件                                              |
| `HOME-008`     | BuildTagGroup             | Desktop S04 | P0     | 需要样式重构 | `home-article-tabs.tsx` 标签                                 | 升级为 BD 标签胶囊组                                                        |
| `HOME-009`     | SectionHeader             | Desktop S04 | P0     | 需要样式重构 | `ornament-primitives.tsx`（`SectionHeading`）                | 对齐 Desktop 22px 衬线区块头                                                |
| `HOME-010`     | Homepage 页面组装         | Desktop S04 | P0     | 存在技术冲突 | `src/app/page.tsx`                                           | 首页内嵌交互规划器与现有 `/` 门户定位/E2E 冲突（`C-03`）                    |
| `TREE-001`     | 天赋节点数据模型          | Desktop S05 | P0     | 可直接复用   | `src/domain/passive-tree/schema.ts`、`poe2-1.0.0.json`       | 4,481 主树 + 506 升华节点 Zod 模型完备                                      |
| `TREE-002`     | 天赋连接数据模型          | Desktop S05 | P0     | 可直接复用   | `schema.ts`（`PassiveEdgeSchema` + `arc`）                   | 5,181 边 + 1,430 轨道弧线几何完备                                           |
| `TREE-003`     | PixiJS 渲染容器           | Desktop S05 | P0     | 存在技术冲突 | `passive-tree-canvas.tsx`（Canvas 2D）                       | 与 `ADR-005`（60fps Canvas 2D）冲突且未装 PixiJS（`C-01`）                  |
| `TREE-004`     | PassiveNode               | Desktop S05 | P0     | 需要样式重构 | `passive-tree-canvas.tsx` 节点绘制                           | 按 8–72px 分级与星界/路线光环重绘样式                                       |
| `TREE-005`     | PassiveConnection         | Desktop S05 | P0     | 需要样式重构 | `canvas-edge-draw.ts`                                        | 保留弧线路径，升级 1–2.5px 线宽与路线发光/虚线                              |
| `TREE-006`     | 画布缩放                  | Desktop S05 | P0     | 可直接复用   | `canvas-wheel-zoom.ts`、`passive-tree-canvas.tsx`            | 已支持非被动滚轮锚点缩放、捏合与工具栏按钮                                  |
| `TREE-007`     | 画布拖动                  | Desktop S05 | P0     | 可直接复用   | `passive-tree-canvas.tsx` Pointer Events                     | 单指/鼠标拖动与多指状态机已完备                                             |
| `TREE-008`     | 节点选择                  | Desktop S05 | P0     | 可直接复用   | `passive-tree-canvas.tsx`（点击/双击/世界坐标命中）          | 选中查看、双击设/消目标已完备                                               |
| `TREE-009`     | 节点悬停提示              | Desktop S05 | P0     | 需要样式重构 | `passive-tree-canvas.tsx`（`canvas-hover-tooltip`）          | 已有悬停浮层，需按 Desktop Token 美化                                       |
| `TREE-010`     | CanvasToolbar             | Desktop S05 | P0     | 需要样式重构 | `passive-tree-canvas.tsx` 工具栏                             | 改为右侧悬浮 32px 垂直工具按钮组                                            |
| `TREE-011`     | MiniMap                   | Desktop S05 | P0     | 需要新增实现 | `build-card-exporter.ts`（离线缩略图）                       | 需在画布右下角新增 `132×96` 实时定位小地图                                  |
| `TREE-012`     | 画布性能优化              | Desktop S05 | P0     | 需要功能扩展 | `canvas-label-layout.ts`、Viewport Culling                   | 已达 60fps；需针对多路线同屏叠加做回归优化                                  |
| `PLAN-001`     | PlannerHeader             | Desktop S05 | P0     | 需要新增实现 | `passive-tree-planner.tsx` 顶部区                            | 新增 52px 高规划器顶栏                                                      |
| `PLAN-002`     | PlannerTabs               | Desktop S05 | P0     | 需要新增实现 | 无（现为纵向展开区块）                                       | 新增「天赋树 / 路线对比 / 预算构建」Tabs                                    |
| `PLAN-003`     | PlannerActions            | Desktop S05 | P0     | 需要样式重构 | `passive-tree-planner.tsx` 顶部 4 按钮                       | 收拢为「新建方案」「导入/导出 ▾」「分享方案」「全屏」                       |
| `PLAN-004`     | RouteSidebar              | Desktop S05 | P0     | 需要功能扩展 | `passive-tree-planner.tsx` 本地 BD 方案列表                  | 改造为左侧 220px 路线管理栏（搜索 + 方案 + 对比勾选）                       |
| `PLAN-005`     | RoutePlanCard             | Desktop S05 | P0     | 需要新增实现 | `build-library.ts` 列表项                                    | 新增 48–56px 方案卡片（路线色点 + 显隐眼图标 + `⋮`）                        |
| `PLAN-006`     | 创建方案                  | Desktop S05 | P0     | 需要功能扩展 | `upsertSavedBuild`                                           | 支持从工作台「+」创建多套对比方案                                           |
| `PLAN-007`     | 编辑方案                  | Desktop S05 | P0     | 需要功能扩展 | `renameSavedBuild`                                           | 扩展名称/路线色/说明编辑能力                                                |
| `PLAN-008`     | 删除方案                  | Desktop S05 | P0     | 可直接复用   | `deleteSavedBuild`                                           | 已在 `build-library.ts` 实现                                                |
| `PLAN-009`     | 复制方案                  | Desktop S05 | P0     | 需要新增实现 | 无                                                           | 需在 `build-library.ts` 新增一键克隆方案                                    |
| `PLAN-010`     | 路线显示与隐藏            | Desktop S05 | P0     | 需要新增实现 | 无（当前仅单条高亮对比）                                     | 需支持 A/B/C/D 多路线独立开关并同屏渲染                                     |
| `PLAN-011`     | JSON 导入导出             | Desktop S05 | P0     | 可直接复用   | `export.ts` + `passive-tree-adapter.ts`（`D05/D06`）         | 往返导出导入与错误码提示已完整实现                                          |
| `PLAN-012`     | 本地持久化                | Desktop S05 | P0     | 需要功能扩展 | `build-library.ts`（`poe2-wiki:saved-builds:v1`）            | 扩展保存当前激活/显示方案集合状态                                           |
| `ALG-001`      | 天赋树图结构              | Desktop S05 | P0     | 可直接复用   | `src/domain/passive-tree/graph.ts`                           | `buildGraphIndex` 无框架依赖且已压测                                        |
| `ALG-002`      | BFS 最少节点路径          | Desktop S05 | P0     | 可直接复用   | `pathfinding.ts`（`shortestPathBfs`）                        | 已实现并通过单测                                                            |
| `ALG-003`      | Dijkstra 加权路径         | Desktop S05 | P0     | 可直接复用   | `pathfinding.ts`（`shortestPathDijkstra`）                   | 二叉最小堆已实现                                                            |
| `ALG-004`      | A* 路径搜索               | Desktop S05 | P0     | 需要人工确认 | 无（`ADR-006` 已用 Dijkstra + Steiner MST）                  | 4,481 节点实测寻路已达 `8.172ms`，需确认是否仍需单独写 A*                   |
| `ALG-005`      | 多目标节点连接            | Desktop S05 | P0     | 可直接复用   | `solveSteinerApproxMst`                                      | 2-近似 MST + 剪枝已实现并注明非全局最优                                     |
| `ALG-006`      | 节点收益权重              | Desktop S05 | P0     | 可直接复用   | `planner.ts`（`benefitWeights` / `benefitStrength`）         | 非负代价权重机制已实现                                                      |
| `ALG-007`      | 天赋点预算约束            | Desktop S05 | P0     | 可直接复用   | `planner.ts`（`pointBudget` / `overBudget`）                 | 预算统计与超限告警已实现                                                    |
| `ALG-008`      | 路线差异计算              | Desktop S05 | P0     | 可直接复用   | `compare.ts`（`comparePassiveRoutes`）                       | 点数/共同/独有/属性收益差均已实现                                           |
| `ALG-009`      | 算法测试                  | Desktop S05 | P0     | 可直接复用   | `passive-tree-pathfinding.test.ts` 等                        | 已有完整边界单测；若新增 A* 再补充                                          |
| `ALG-010`      | 性能基准测试              | Desktop S05 | P0     | 可直接复用   | `benchmark-a01.ts`、`benchmark-a05.ts`、`a05-stress.test.ts` | 1,600 与 4,481 节点实景基准已完备                                           |
| `ANALYSIS-001` | RouteComparisonTable      | Desktop S05 | P0     | 需要样式重构 | `passive-tree-planner.tsx` 对比区域                          | 改造为 32px 表头 / 28px 行 / 右对齐等宽数值表                               |
| `ANALYSIS-002` | 路线点数统计              | Desktop S05 | P0     | 可直接复用   | `comparePassiveRoutes`                                       | 已在领域层计算 `allocatedPoints` 与差值                                     |
| `ANALYSIS-003` | 共同节点统计              | Desktop S05 | P0     | 可直接复用   | `comparePassiveRoutes`（`sharedNodeIds`）                    | 已在领域层精确统计                                                          |
| `ANALYSIS-004` | 差异节点统计              | Desktop S05 | P0     | 可直接复用   | `comparePassiveRoutes`（`onlyRouteAIds` / `onlyRouteBIds`）  | 已在领域层精确统计                                                          |
| `ANALYSIS-005` | 属性收益对比              | Desktop S05 | P0     | 可直接复用   | `comparePassiveRoutes`（`attributeDeltas`）                  | 已含中文化词缀与差异值                                                      |
| `ANALYSIS-006` | BudgetOverview            | Desktop S05 | P0     | 需要人工确认 | 无                                                           | 无真实市价数据，须裁决是否做示例演示或延后（`C-04`）                        |
| `ANALYSIS-007` | CurrencyValue             | Desktop S05 | P0     | 需要人工确认 | 无                                                           | 通货图标与价格单位需确认示例策略（`C-04`）                                  |
| `ANALYSIS-008` | 预算构建详情              | Desktop S05 | P0     | 需要人工确认 | 无                                                           | 装备造价清单无数据源（`C-04`）                                              |
| `FAV-001`      | FavoritesPanel            | Desktop S05 | P0     | 需要新增实现 | 无                                                           | 右侧 264px 独立滚动收藏面板                                                 |
| `FAV-002`      | FavoritesTabs             | Desktop S05 | P0     | 需要新增实现 | 无                                                           | `BD / 装备 / 天赋方案` 3 分类 Tab                                           |
| `FAV-003`      | FavoriteBuildItem         | Desktop S05 | P0     | 需要功能扩展 | `SavedPassiveBuild`                                          | 扩展缩略图、标签（72–80px 卡片）                                            |
| `FAV-004`      | FavoriteEquipmentItem     | Desktop S05 | P0     | 需要新增实现 | `/items` 图鉴条目                                            | 新增装备收藏项并与 `/items` 联动                                            |
| `FAV-005`      | FavoritePassivePlanItem   | Desktop S05 | P0     | 需要功能扩展 | `SavedPassiveBuild`                                          | 复用已有 `build-library.ts` 方案数据                                        |
| `FAV-006`      | 添加收藏                  | Desktop S05 | P0     | 需要功能扩展 | `upsertSavedBuild`                                           | 扩展支持 BD/装备/天赋方案统一收藏                                           |
| `FAV-007`      | 删除收藏                  | Desktop S05 | P0     | 需要功能扩展 | `deleteSavedBuild`                                           | 扩展至全品类收藏移除                                                        |
| `FAV-008`      | 本地持久化                | Desktop S05 | P0     | 需要功能扩展 | `localStorage` (`build-library.ts`)                          | 扩展或新建版本化收藏库 Zod Schema                                           |
| `SHOW-001`     | 设计系统总览              | Desktop S06 | P0     | 需要新增实现 | 无                                                           | 新建 `/design-system` 总览路由                                              |
| `SHOW-002`     | Tokens 展示               | Desktop S06 | P0     | 需要新增实现 | 无                                                           | 新建 `/design-system/tokens`                                                |
| `SHOW-003`     | 装饰展示                  | Desktop S06 | P0     | 需要新增实现 | 无                                                           | 新建 `/design-system/ornaments`                                             |
| `SHOW-004`     | 按钮展示                  | Desktop S06 | P0     | 需要新增实现 | 无                                                           | 新建 `/design-system/buttons`                                               |
| `SHOW-005`     | 表单展示                  | Desktop S06 | P0     | 需要新增实现 | 无                                                           | 新建 `/design-system/forms`                                                 |
| `SHOW-006`     | 导航展示                  | Desktop S06 | P0     | 需要新增实现 | 无                                                           | 新建 `/design-system/navigation`                                            |
| `SHOW-007`     | 面板展示                  | Desktop S06 | P0     | 需要新增实现 | 无                                                           | 新建 `/design-system/panels`                                                |
| `SHOW-008`     | 首页组件展示              | Desktop S06 | P0     | 需要新增实现 | 无                                                           | 新建 `/design-system/home`                                                  |
| `SHOW-009`     | 天赋树展示                | Desktop S06 | P0     | 需要新增实现 | 无                                                           | 新建 `/design-system/passive-tree`                                          |
| `SHOW-010`     | 工作台展示                | Desktop S06 | P0     | 需要新增实现 | 无                                                           | 新建 `/design-system/workspace`                                             |
| `SHOW-011`     | 收藏展示                  | Desktop S06 | P0     | 需要新增实现 | 无                                                           | 新建 `/design-system/favorites`                                             |
| `SHOW-012`     | 完善 Storybook            | Desktop S06 | P0     | 存在技术冲突 | 未安装                                                       | 依赖 `INIT-006` Storybook 审批（`C-06`）                                    |
| `SHOW-013`     | 八组 UI Kit               | Desktop S06 | P0     | 需要新增实现 | 无                                                           | 汇总 8 组组件规范展示板                                                     |
| `QA-001`       | TypeScript 检查           | Desktop S07 | P0     | 可直接复用   | `pnpm typecheck`                                             | 复用命令行配置，S07 须重测                                                  |
| `QA-002`       | ESLint 检查               | Desktop S07 | P0     | 可直接复用   | `pnpm lint`                                                  | 复用命令行配置，S07 须重测                                                  |
| `QA-003`       | 单元测试                  | Desktop S07 | P0     | 需要功能扩展 | `pnpm test`（16 套）                                         | S07 需覆盖新增组件与收藏库单测                                              |
| `QA-004`       | 组件测试                  | Desktop S07 | P0     | 需要新增实现 | 当前偏纯逻辑单测                                             | 需引入 DOM/组件交互测试                                                     |
| `QA-005`       | Playwright E2E            | Desktop S07 | P0     | 需要功能扩展 | `pnpm test:e2e`（15 套）                                     | 需扩展 Desktop 工作台交互用例                                               |
| `QA-006`       | Storybook 构建            | Desktop S07 | P0     | 存在技术冲突 | 未安装                                                       | 依赖 `INIT-006` 裁决（`C-06`）                                              |
| `QA-007`       | 生产构建                  | Desktop S07 | P0     | 可直接复用   | `pnpm build`                                                 | 复用 `build:search-index && next build`                                     |
| `QA-008`       | 浏览器交互                | Desktop S07 | P0     | 需要新增实现 | 无                                                           | S07 独立验证搜索/导航/方案/收藏闭环                                         |
| `QA-009`       | 多分辨率截图              | Desktop S07 | P0     | 需要功能扩展 | `playwright.config.ts` + S00 截图脚本                        | 补全 `2560/1920/1440/1280/1024` 截图留证                                    |
| `QA-010`       | 视觉回归                  | Desktop S07 | P0     | 需要新增实现 | S00 基线截图                                                 | S07 对照参考图与 S00 基线执行差异比对                                       |
| `QA-011`       | 键盘及焦点                | Desktop S07 | P0     | 需要功能扩展 | 现有焦点环校验                                               | S07 覆盖全部新增组件 Tab/Esc/Enter 键盘流                                   |
| `QA-012`       | 文字对比度                | Desktop S07 | P0     | 需要新增实现 | `DESIGN-SPEC.md` 对比度红线                                  | S07 实测全站新 Token 下 WCAG 对比度                                         |
| `QA-013`       | 天赋树性能                | Desktop S07 | P0     | 可直接复用   | `/passive-tree/benchmark` + `bench:a05`                      | 复用 60fps 与 4,481 节点基准测试                                            |
| `QA-014`       | 数据真实性                | Desktop S07 | P0     | 可直接复用   | `validate:data` + `validate:content`                         | 复用校验脚本并核查示例数据显式标识                                          |
| `QA-015`       | 组件复用                  | Desktop S07 | P0     | 需要新增实现 | 无                                                           | S07 审查 `/design-system` 与业务页组件零重复                                |
| `QA-016`       | Token 一致性              | Desktop S07 | P0     | 需要新增实现 | 无                                                           | S07 审计零未授权硬编码色值                                                  |
| `QA-017`       | 问题修复与回归            | Desktop S07 | P0     | 需要新增实现 | 无                                                           | S07 P0 清零与回归复测                                                       |
| `QA-018`       | 最终 QA 报告              | Desktop S07 | P0     | 需要新增实现 | 无                                                           | Agent 07 产出最终独立 QA 报告                                               |
