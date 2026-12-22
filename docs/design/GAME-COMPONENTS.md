# Web PC 业务与天赋树规划组件规范（TREE / PLAN / ALG / ANALYSIS / FAV）

> 所属阶段：Sprint 05 · 适用基线：PoE2 Wiki Web Edition（Next.js 响应式 Web 单代码库，覆盖 Web PC `1024px–2560px+` 与 Mobile Web `<768px`）  
> 架构对齐：[ADR-005 天赋树渲染选型](../decisions/ADR-005-passive-tree-renderer.md) · [ADR-006 路径优化算法](../decisions/ADR-006-passive-tree-pathfinding.md) · [ADR-007 Desktop V1.0 对齐边界](../adr/ADR-007-desktop-v1-architecture-alignment.md) · `AGENTS.md` 规则 10（禁止编造实时市价与游戏数据）

---

## 1. 概述与架构裁决（Section 1）

Sprint 05 在 `src/design-system/{tree,planner,favorites}/` 与 `src/domain/{passive-tree,favorites}/` 交付了 50 项核心业务能力（`TREE-001..012`、`PLAN-001..012`、`ALG-001..010`、`ANALYSIS-001..008`、`FAV-001..008`），并通过隔离预览路由 `/design-system/sprint-05` 接入官方 4,481 节点 PoE2 1.0.0 天赋树数据集完成四区工作台装配，**不触碰现网 `/` 与 `/passive-tree` 生产路由**。

核心强制约束：

1. **HTML5 Canvas 2D 渲染（ADR-005 / ADR-007 决策 A）**：`TreeCanvasStage` 与 `MiniMap` 严格使用原生 **HTML5 Canvas 2D** 与现有 `drawPassiveEdgePath` / `computeCursorAnchoredWheelTransform` / `computeCanvasLabelPlacements` 能力，**严禁引入 `pixi.js`**。
2. **示例预算边界（ADR-007 决策 D & `AGENTS.md` 规则 10）**：`BudgetOverview` 与 `CurrencyValue` 不接入任何实时交易行市价，强制展示显著警示标签 **`示例模板 · 非实时市价`**，并允许用户自行修改通货种类与数量估算。
3. **Design Token 纯净度**：全部样式基于 `.ds-theme` 与 `--ds-*` 变量（含四路线语义色 `--ds-route-a..d`），零遗留旧版硬编码色值（`#111112` / `#1e1e24` / `#d3bc8e`）。

---

## 2. 架构分层与目录映射（Section 2）

| 模块域 | 任务 ID 覆盖 | 代码路径 | 核心职责 |
| :--- | :--- | :--- | :--- |
| 天赋树画布层 | `TREE-001..012` | `src/design-system/tree/` | HTML5 Canvas 2D 主画布、分层节点、四路线叠加、缩放平移、`CanvasToolbar`、`MiniMap` |
| 路线规划层 | `PLAN-001..012` | `src/design-system/planner/` | `PlannerHeader`、`PlannerTabs`、`PlannerActions`、`RouteSidebar`、`RoutePlanCard`、CRUD、JSON 导入导出与 `localStorage` |
| 图论与寻路层 | `ALG-001..010` | `src/domain/passive-tree/` | 邻接图索引、BFS、Dijkstra、`findShortestPathAStar`（`ALG-004`）、Steiner 2-近似 / 精确解、多目标规划与路线对比 |
| 对比与预算层 | `ANALYSIS-001..008` | `src/design-system/planner/` | `RouteComparisonTable`、`BudgetOverview`、`CurrencyValue`（ADR-007 决策 D 示例模板） |
| 收藏持久化层 | `FAV-001..008` | `src/domain/favorites/` + `src/design-system/favorites/` | Zod 校验 `FavoritesStoreSchema`、`poe2wiki.favorites.v1` 持久化、`FavoritesPanel` / `FavoritesTabs` 及三类条目卡 |
| 工作台集成页 | Sprint 05 Preview | `src/app/design-system/sprint-05/` | `DesktopAppShell` + `WorkspaceGrid` 四区装配，按需加载 `/api/passive-tree/official` |

---

## 3. 天赋树画布组件规范（`TREE-001..012` · Section 3）

| ID | 能力项 | 实现文件与关键机制 |
| :--- | :--- | :--- |
| `TREE-001` | 官方数据接入与 Schema 校验 | 通过 `/api/passive-tree/official` 加载 `poe2-1.0.0.json`（4,481 节点 / 5,181 连线），SSR 以 `sample-graph.json` 瞬时渲染后无缝切换 |
| `TREE-002` | Canvas 2D 颜色 Token 桥接 | `resolveDsCanvasColor(el, cssVar)` 从 `.ds-theme` 动态读取 `--ds-*` 计算值并回退至 `DESKTOP_COLOR_TOKENS` |
| `TREE-003` | HTML5 Canvas 2D 主画布（ADR-005/007） | `TreeCanvasStage`（`tree-canvas-stage.tsx`）采用高 DPI `devicePixelRatio` 缩放与双层连线/节点绘制，零 `pixi.js` |
| `TREE-004` | 节点分层半径与语义样式 | `class_start (18)` > `keystone (14.5)` > `notable (10.5)` > `mastery (8.5)` > `jewel_socket (7.5)` > `small (4.5)` |
| `TREE-005` | 曲线与直线连线复用 | 复用 `@/features/passive-tree/canvas-edge-draw` 的 `drawPassiveEdgePath` 支持官方轨道圆弧与直线 |
| `TREE-006` | 多路线叠加（`--ds-route-a..d`） | `routes?: TreeRouteOverlay[]` 支持 4 条路线同屏叠加高亮与路线颜色图例 |
| `TREE-007` | 光标锚定滚轮缩放（`0.25x–4x`） | 复用 `computeCursorAnchoredWheelTransform` 保持指针下世界坐标稳定 |
| `TREE-008` | 指针拖拽平移与点击选点 | Pointer Events 支持流畅拖拽、单击查看节点详情、双击/按钮切换当前方案目标节点 |
| `TREE-009` | 防碰撞节点标签排版 | 复用 `computeCanvasLabelPlacements` 在高倍率缩放下按优先级显示基石与核心天赋标签 |
| `TREE-010` | 画布悬浮工具条 | `CanvasToolbar`（`canvas-toolbar.tsx`）：放大、缩小、缩放倍率读数、重置视图、适配路线、切换标签、全屏切换 |
| `TREE-011` | 实时缩略小地图 | `MiniMap`（`mini-map.tsx`）：`132×96px` Canvas 2D 实时绘制全树点阵、可见路线与当前视口框，支持点击/拖拽定位 |
| `TREE-012` | 无障碍键盘与悬停提示 | 键盘方向键/缩放快捷键、节点悬停 Tooltip、`aria-label` 与 `CornerOrnament` 装饰框 |

---

## 4. 路线规划器组件规范（`PLAN-001..012` · Section 4）

| ID | 组件 / 能力 | 实现文件与关键机制 |
| :--- | :--- | :--- |
| `PLAN-001` | `PlannerHeader` | `planner-header.tsx`：工作台标题、数据集版本流金徽章、当前激活方案、点数/预算读数与右侧操作槽 |
| `PLAN-002` | `PlannerTabs` | `planner-tabs.tsx`：基于 `GameTabs` 封装 `天赋树` / `路线对比` / `预算构建` 三视图切换与计数徽章 |
| `PLAN-003` | `PlannerActions` | `planner-actions.tsx`：`新建方案`、`导入导出` `DropdownMenu`（导入/导出/清空）、`分享`（复制链接反馈）、`导出` |
| `PLAN-004` | `RouteSidebar` | `route-sidebar.tsx`：双语节点 `SearchInput`、实时匹配列表、可滚动方案列表、可见统计与「路线对比分析」按钮 |
| `PLAN-005` | `RoutePlanCard` | `route-plan-card.tsx`：左侧路线色条、激活态金框高亮、点数/目标数徽章与操作栏 |
| `PLAN-006` | 方案显隐控制 | 卡片内置路线色 `Checkbox`（`tone={plan.colorSlot}`），即时切换该路线在 Canvas 2D 与 MiniMap 上的显示状态 |
| `PLAN-007` | 自动色槽分配 | `assignNextRouteColorSlot` 按最少使用原则轮转分配 `--ds-route-a..d`（青/紫/金/绿） |
| `PLAN-008` | 创建与复制方案 | `createRoutePlan` / `duplicateRoutePlan` 经 Zod `RoutePlanRecordSchema` 校验并受 `MAX_ROUTE_PLANS (16)` 上限保护 |
| `PLAN-009` | 内联重命名与编辑 | 卡片内支持内联 `Input` 回车确认 / `Escape` 取消，配合 `renameRoutePlan` / `editRoutePlan` |
| `PLAN-010` | 删除与安全回退 | `deleteRoutePlan` 移除方案并自动将激活项回退至剩余首项 |
| `PLAN-011` | 严格 JSON 导入导出 | `exportRoutePlansToJson` / `importRoutePlansFromJson` 拒绝非法 JSON 或不符合 `RoutePlanCollectionSchema` 的载荷 |
| `PLAN-012` | `localStorage` 持久化 | `loadRoutePlansFromStorage` / `saveRoutePlansToStorage`（键 `poe2wiki.planner.routes.v1`），内置 SSR 与损坏 JSON 兜底 |

---

## 5. 路径算法引擎规范（`ALG-001..010` · Section 5）

| ID | 算法 / 能力 | 实现文件与性能/正确性保证 |
| :--- | :--- | :--- |
| `ALG-001` | 图索引构建 | `buildGraphIndex`（`src/domain/passive-tree/graph.ts`）构建 `O(1)` 节点查询与无向邻接表 |
| `ALG-002` | 无权最短路（BFS） | `shortestPathBfs`（`pathfinding.ts`）用于等权跳数最短路径计算 |
| `ALG-003` | 带权最短路（Dijkstra） | `shortestPathDijkstra`（`pathfinding.ts`）作为最优代价基准与多源距离矩阵核心 |
| `ALG-004` | **A* 启发式最短路** | `findShortestPathAStar`（`src/domain/passive-tree/astar.ts`）：基于节点 `(x, y)` 坐标计算可采纳且一致的欧几里得启发式缩放系数 `min(w / d) * (1 - 1e-12)`，保证与 Dijkstra 完全等优，4,481 节点官方树耗时 `< 200ms` |
| `ALG-005` | 多目标 Steiner 2-近似 | `solveSteinerApproxMst`：在终端度量闭包上构建 MST 并回展最短路 |
| `ALG-006` | 小规模 Steiner 精确求解 | `solveSteinerExact`：Dreyfus-Wagner 动态规划精确求解 |
| `ALG-007` | 点数预算与属性收益加权 | `planPassiveRoute`（`planner.ts`）：支持 `pointBudget` 超限判定与 `benefitWeights` 有效边权折扣 |
| `ALG-008` | 多路线差异对比 | `comparePassiveRoutes`（`compare.ts`）：输出可行性、点数差、基础边权差、收益评分差、共有/独占节点与属性差值 |
| `ALG-009` | 中英双语节点检索 | `searchPassiveNodes`：结合同义词扩展与 5 级相关性排序 |
| `ALG-010` | 节点属性中文本地化 | `localizeAttributeLabel`（`attribute-i18n.ts`）：覆盖 PoE2 核心攻防与资源属性译名 |

---

## 6. 路线对比与预算分析规范（`ANALYSIS-001..008` · Section 6）

| ID | 组件 / 能力 | 实现文件与关键约束 |
| :--- | :--- | :--- |
| `ANALYSIS-001` | `RouteComparisonTable` 容器 | `route-comparison-table.tsx`：消费真实 `RouteComparisonResult`，空态使用 `EmptyState` 引导 |
| `ANALYSIS-002` | 路线可行性徽章 | 映射 `feasible`（可行 / `success`）、`over-budget`（超出预算 / `warning`）、`unreachable`（不可达 / `danger`） |
| `ANALYSIS-003` | KPI 概览与 A/B 互换 | 展示点数、收益评分、共同节点数、仅 A / 仅 B 差异节点数，并提供「互换 A/B」按钮 |
| `ANALYSIS-004` | 等宽数字差值表 | 所有数值列使用 `.ds-type-numeric`（`tabular-nums`），按正向/反向收益语义着色（`--ds-success` / `--ds-danger`） |
| `ANALYSIS-005` | 本地化属性差值行 | 通过 `localizeAttributeLabel` 逐项展示 `attributeDeltas` 的 A 值、B 值与 `B - A` 差值 |
| `ANALYSIS-006` | `BudgetOverview` 预算模板 | `budget-overview.tsx`：5 类部位（武器/防具/饰品/珠宝/宝石）自定义通货类型与数值估算，带「恢复模板」重置 |
| `ANALYSIS-007` | `CurrencyValue` 通货徽章 | `currency-value.tsx`：支持神圣石（Divine）/ 崇高石（Exalted）/ 混沌石（Chaos），显式附带 `示例` 标记 |
| `ANALYSIS-008` | **ADR-007 决策 D 免责声明** | 顶部 `GameBadge` + `role="note"` 横幅 + 汇总栏三重显式标注 **`示例模板 · 非实时市价`**，严禁伪造实时市价 |

---

## 7. 收藏与构筑库组件规范（`FAV-001..008` · Section 7）

| ID | 组件 / 能力 | 实现文件与关键机制 |
| :--- | :--- | :--- |
| `FAV-001` | `FavoritesPanel` 主面板 | `favorites-panel.tsx`：默认宽 `var(--ds-favorites-width, 264px)`，`framed={false}` 可无缝嵌入 `WorkspaceGrid` 与 `Drawer` |
| `FAV-002` | `FavoritesTabs` 分类切换 | `favorites-tabs.tsx`：基于 `GameTabs` 提供 `BD` / `装备` / `天赋方案` 三分类实时计数 |
| `FAV-003` | `FavoriteBuildItem` | `favorite-build-item.tsx`：职业/升华、版本徽章、最多 3 枚语义 `Tag` 与移除按钮 |
| `FAV-004` | `FavoriteEquipmentItem` | `favorite-equipment-item.tsx`：底材/稀有度语义色标、部位标签与移除按钮 |
| `FAV-005` | `FavoritePassivePlanItem` | `favorite-passive-plan-item.tsx`：路线色点（`--ds-route-a..d`）、点数/目标数读数与移除按钮 |
| `FAV-006` | Zod Schema 领域模型 | `src/domain/favorites/store.ts`：`FavoritesStoreSchema`、`addFavorite`（去重前置）、`removeFavorite`、`hasFavorite`、`getFavoriteCounts` |
| `FAV-007` | `localStorage` 跨刷新持久化 | `FAVORITES_STORAGE_KEY = "poe2wiki.favorites.v1"`，结合 `useSyncExternalStore` 与 `storage` 事件实现实时同步与损坏 JSON 安全回退 |
| `FAV-008` | 响应式 Drawer 折叠 | 在 `WorkspaceGrid` 容器宽度 `< 1060px`（含 `1024×768` 与移动端）自动收起为右侧滑出 `Drawer`，通过「收藏与构筑库」按钮开关 |

---

## 8. Design Tokens 与视觉契约（Section 8）

- **背景与层次**：`--ds-bg-base`（`#080B10`）、`--ds-bg-panel`、`--ds-bg-card`、`--ds-bg-elevated`、`--ds-bg-input`
- **流金与星界高亮**：`--ds-gold-primary`（`#D4B780`）、`--ds-gold-bright`、`--ds-gold-border`、`--ds-arcane-border`、`--ds-cyan-glow`
- **四路线语义色**：`--ds-route-a`（青色星轨）、`--ds-route-b`（秘法紫）、`--ds-route-c`（琥珀金）、`--ds-route-d`（翡翠绿）
- **状态与等宽数字**：`--ds-success`、`--ds-warning`、`--ds-danger`、`.ds-type-numeric`（`font-variant-numeric: tabular-nums`）

---

## 9. 核心 TypeScript Props 契约（Section 9）

- `TreeCanvasStageProps`: `{ graph, startNodeId?, targetNodeIds?, routes?, highlightedNodeIds?, inspectedNodeId?, focusRequest?, minZoom?, maxZoom?, showToolbar?, showMiniMap?, onSelectNode?, onToggleTarget? }`
- `RouteSidebarProps`: `{ plans, activePlanId, allocatedPointsByPlanId?, searchQuery, onSearchQueryChange, searchMatches?, onSelectSearchMatch?, onSelectPlan, onToggleVisibility, onCreatePlan?, onRenamePlan?, onDuplicatePlan?, onDeletePlan?, onCompareRoutes? }`
- `RouteComparisonTableProps`: `{ comparison: RouteComparisonResult | null, routeAColorSlot?, routeBColorSlot?, onSwapRoutes? }`
- `BudgetOverviewProps`: `{ categories?, defaultCategories?, onCategoriesChange?, title? }`
- `FavoritesPanelProps`: `{ store?, onStoreChange?, activeTab?, onTabChange?, onAddItem?, enableDemoTrigger?, framed?, storageKey?, maxHeight? }`

---

## 10. 交互流程与状态机（Section 10）

1. **首屏加载与无缝升级**：Server Component 传入轻量 `sample-graph.json` 保证瞬时 SSR 无空白；Client 挂载后拉取 `/api/passive-tree/official` 经 `validatePassiveTreeGraph` 校验后切换至 4,481 节点官方主树，并恢复 `localStorage` 中兼容的路线方案或初始化 Warrior 双对照方案。
2. **多路线同屏叠加**：在 `RouteSidebar` 新建/复制/勾选路线显隐 → `planPassiveRoute` 实时重算选中节点与边 → `TreeCanvasStage` 与 `MiniMap` 同步渲染 `--ds-route-a..d` 叠加路径。
3. **三视图无缝切换**：`天赋树`（Canvas 2D + MiniMap）↔ `路线对比`（`comparePassiveRoutes` 实时差值表）↔ `预算构建`（用户自定义通货模板）。
4. **本地持久化闭环**：路线方案与收藏夹分别写入 `poe2wiki.planner.routes.v1` 与 `poe2wiki.favorites.v1`，刷新页面后状态完整保留。

---

## 11. 响应式断点行为（Section 11）

| 断点 / 视口 | `DesktopSidebar` | `WorkspaceGrid` 分区排布 | `FavoritesPanel` 呈现形式 | 溢出要求 |
| :--- | :--- | :--- | :--- | :--- |
| `360×800` / `390×844` | 隐藏（启用底部 7 路由导航） | 单列纵向堆叠（方案栏 → 画布/Tabs → 分析栏） | 顶部按钮触发右侧 `Drawer` | `scrollWidth <= innerWidth` |
| `768×1024` | 展开 `144px` | 单列纵向堆叠（容器 `< 800px`） | 顶部按钮触发右侧 `Drawer` | `scrollWidth <= innerWidth` |
| `1024×768` | 展开 `144px`（可折叠 `64px`） | 三列横排（方案栏 + 主画布 + 可调分析栏） | **自动折叠为右侧 `Drawer`** | `scrollWidth <= innerWidth` |
| `1280×800` / `1440×900` | 展开 `144px` | 四列全展开（方案栏 + 主画布 + 可调分析栏 + 内联收藏栏） | 右侧固定列内联常驻 | `scrollWidth <= innerWidth` |

---

## 12. 无障碍与键盘支持（Section 12）

- 所有图标按钮（`CanvasToolbar`、`RoutePlanCard`、`Favorite*Item`）提供完整中文 `aria-label`。
- `PlannerTabs` / `FavoritesTabs` 复用 `GameTabs` WAI-ARIA `tablist` / `tab` / `tabpanel` 语义及方向键切换。
- `Dialog`（JSON 导入导出）与 `Drawer`（`1024×768` 收藏夹）均支持 `Escape` 关闭与焦点可预测回退。
- `BudgetOverview` 免责声明使用 `role="note"`，JSON 导入校验错误使用 `role="alert"`。

---

## 13. Do & Don't 规范（Section 13）

- **Do**：始终通过 `@/design-system` 与 `@/domain/passive-tree` 统一入口导入组件和算法；在 Canvas 2D 中使用 `resolveDsCanvasColor` 读取 `--ds-*` 变量；为预算估算保留 `示例模板 · 非实时市价` 标注。
- **Don't**：不要引入 `pixi.js` 或其他重型 WebGL 依赖；不要在预算模块硬编码伪造的实时交易行价格；不要在 Sprint 05 隔离验证阶段修改现网 `/` 或 `/passive-tree` 路由。

---

## 14. 验收标准与自动化测试门禁（Section 14）

| 验证维度 | 命令 / 测试套件 | 验收门槛 |
| :--- | :--- | :--- |
| 类型与代码规范 | `pnpm typecheck && pnpm lint` | 0 TypeScript 错误，0 ESLint 错误与警告 |
| 算法与组件单测 | `vitest run tests/unit/{passive-tree-astar,design-system-tree,design-system-planner,design-system-favorites}.test.ts` | 全部通过；4,481 节点 A* 耗时 `< 200ms` 且与 Dijkstra 等优；零遗留色值 |
| 多视口 E2E 回归 | `playwright test tests/e2e/sprint-05-workbench.spec.ts` | 5 个标准视口 + `1024×768` 全部 HTTP 200、零控制台/页面错误、零横向溢出；覆盖方案新建/显隐、三 Tab 切换、示例预算免责声明、收藏增删跨刷新持久化与 `1024×768` Drawer 开关 |
