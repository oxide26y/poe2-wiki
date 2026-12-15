# Web PC 首页组件与工作台组装规范（HOME-001..010）

> 所属阶段：Sprint 04 · 适用基线：PoE2 Wiki Web Edition（Next.js 响应式 Web 单代码库，覆盖 Web PC `1024px–2560px+` 与 Mobile Web `<768px`）  
> 设计参考：[CONFLICT-REPORT C-03/C-04](CONFLICT-REPORT.md) · [ADR-007](../adr/ADR-007-desktop-v1-architecture-alignment.md) · `AGENTS.md` 规则 10（禁止编造游戏数据或虚假市价）

---

## 1. 概述与真实数据原则

`src/design-system/home/` 下的 10 个组件（`HOME-001`–`HOME-010`）将暗黑幻想 × 流金星界视觉系统落地到首页门户与工作台预览中：

1. **图文装饰严格分离**：5 份向量插画资产存放于 `public/assets/home/*.svg`，**严格禁止包含任何 `<text>` 节点**；所有文本、徽章、按钮与交互链接均在 React DOM 层叠加渲染，配合 `ArtworkOverlay` 与 `MagicGlow` 保证对比度。
2. **100% 真实仓储数据驱动**：`WebHomepage`（`HOME-010`）所有数值均从 `wiki-repository.ts` 注入（4,481 主树节点、5,181 连线、12 职业 / 26 升华 / 506 升华节点、1,248 技能宝石、2,030 装备与暗金、13 篇已发布词条），不虚构交易行市价，草稿文章严格隔离。
3. **隔离预览门禁**：Sprint 04 通过 `/design-system/sprint-04` 实时连接仓储数据完成 6 视口验证，**暂不替换现网 `/`（`src/app/page.tsx`）**，待阶段门禁通过后再推进切换与 Sprint 05。

---

## 2. 统一组件规范总览（14 段映射）

| ID | 组件 | 核心职责 | Token / 装饰依赖 |
| :--- | :--- | :--- | :--- |
| `HOME-001` | `SeasonHeroBanner` | 星界观测主题首屏横幅：分离 `season-portal-art.svg` 背景与前景标题、真实统计、`SeasonQuickLinks` 与主 CTA | `--ds-bg-panel`、`OrnateFrame` (`featured`)、`ArtworkOverlay`、`MagicGlow` |
| `HOME-002` | `SeasonBadge` | 顶部流金菱形数据集/版本核验角标 | `GameBadge` (`gold`, `diamond`) |
| `HOME-003` | `SeasonQuickLinks` | 竖线（`\|`）分隔的内联快速栏目链接，窄屏自动换行零溢出 | `--ds-gold-border`、`--ds-text-secondary`、`--ds-gold-bright` |
| `HOME-004` | `DatabaseEntryGrid` | 3 列响应式数据库入口矩阵（`md:grid-cols-3` / 移动端单列） | Tailwind Grid + `HOME-005` |
| `HOME-005` | `DatabaseEntryCard` | 左 32% 独立插画 + 右衬线标题、真实数量徽章与简介的可点击卡片 | `OrnateFrame` (`ornate`)、`ArtworkOverlay`、`GameBadge` |
| `HOME-006` | `FeaturedBuildBanner` | 通栏官方升华构筑导览横幅（非虚构市价，明确标注 `构筑示例 · 官方升华路线`） | `OrnateFrame` (`astral`)、`CharacterArtwork`、`BuildTagGroup` |
| `HOME-007` | `CharacterArtwork` | 独立角色/技能插画框，内嵌柔光与边缘压暗渐变 | `MagicGlow`、`ArtworkOverlay`、`--ds-gold-border` |
| `HOME-008` | `BuildTagGroup` | 构筑属性与体系语义标签组（支持 `maxVisible` 与语义色调） | `Tag` (`arcane` / `cyan` / `gold` / `default`) |
| `HOME-009` | `SectionHeader` | 通用区块头（图标框 + 衬线标题 + 徽章 + 副标题 + `MetalDivider` + 右侧「查看全部」链接） | `MetalDivider` (`diamond`)、`GameBadge` |
| `HOME-010` | `WebHomepage` | 首页完整装配组件：接入 `DesktopAppShell`（7 路由）、`SeasonHeroBanner`、`DatabaseEntryGrid`、`FeaturedBuildBanner` 与 `WorkspaceGrid` 四区工作台 | `DesktopAppShell`、`WorkspaceGrid`、`GameTabs`、`OrnatePanel` |

---

## 3. 每个组件的 14 段细则摘要

### `HOME-001` `SeasonHeroBanner`
1. **Component ID**: `HOME-001` (`season-hero-banner.tsx`)
2. **Purpose**: 在首屏呈现高对比度暗黑星界横幅，汇总官方 PoE2 版本与核心体量，提供规划器主 CTA 与 4 项直达链。
3. **Anatomy**: `OrnateFrame (featured)` → 背景层 (`Image` + `MagicGlow` + `ArtworkOverlay`) → 前景左 (`SeasonBadge` + 统计胶囊 + `h2` + `subtitle` + `SeasonQuickLinks`) + 前景右 (`OrnateButton`)。
4. **Design Tokens**: `--ds-bg-panel`、`--ds-gold-bright`、`--ds-text-secondary`、`--ds-border-default`。
5. **Variants**: `featured` 金框变体（单一主视觉标准态）。
6. **Sizes**: 最小高 `164px`，宽度自适应父容器（最高 `2560px`）。
7. **States**: `Default` / CTA `Hover / Active / Focus`（继承 `OrnateButton` 与焦点环）。
8. **TypeScript Props**: `badgeLabel?`, `title`, `subtitle`, `statsSummary?`, `quickLinks`, `ctaLabel?`, `ctaHref?`, `artworkSrc?`, `artworkAlt?`, `className?`。
9. **Interaction**: 点击 CTA 跳转 `/passive-tree`；点击 `quickLinks` 直达对应栏目。
10. **Responsive**: `<1024px` 纵向堆叠、`>=1024px` 左右分栏。
11. **Accessibility**: `as="section"` + `aria-label={title}`；装饰图层标 `aria-hidden="true"`。
12. **Usage**: 首页顶部 `DesktopMain` 第一区块。
13. **Do & Don't**: Do 保持背景插画与文字分离；Don't 在 SVG 内烘焙文字。
14. **Acceptance Criteria**: 6 视口无溢出、无文字重叠、`scrollWidth <= clientWidth`。

### `HOME-002` `SeasonBadge` & `HOME-003` `SeasonQuickLinks`
- **Component IDs**: `HOME-002` / `HOME-003`
- **Purpose / Anatomy / Tokens**: 流金菱形徽章（`GameBadge`）与 `|` 分隔内联链接条（`nav` + 真实数量标记），支持折行而不触发横向溢出。
- **TypeScript Props**: `SeasonBadgeProps { label?, tone?, diamond?, className? }`；`SeasonQuickLinksProps { items: SeasonQuickLinkItem[], className? }`。
- **States & A11y**: 链接具备 `focus-visible` 流金轮廓，分隔竖线 `aria-hidden="true"`。

### `HOME-004` `DatabaseEntryGrid` & `HOME-005` `DatabaseEntryCard`
- **Component IDs**: `HOME-004` / `HOME-005`
- **Purpose / Anatomy / Tokens**: 3 列图文入口矩阵（技能数据库 / 装备数据库 / 百科与职业全书），卡片左 `32%`（`88px–132px`）承载 `entry-*.svg` + `ArtworkOverlay`，右侧承载衬线标题、`GameBadge` 实时统计、2 行摘要及右箭头。
- **Responsive & States**: `grid-cols-1 md:grid-cols-3`；悬浮时边框高亮至 `--ds-gold-primary` 且插画微缩放 `scale-105`。

### `HOME-006` `FeaturedBuildBanner`、`HOME-007` `CharacterArtwork` & `HOME-008` `BuildTagGroup`
- **Component IDs**: `HOME-006` / `HOME-007` / `HOME-008`
- **Purpose**: 展示官方升华路线示例（如 `Sorceress · Stormweaver`），严格标注 `构筑示例 · 官方升华路线`，不输出任何虚构 DPS/市价数字。
- **Anatomy**: `OrnateFrame (astral)` → `CharacterArtwork`（左）+ 徽章/标题/简介/`BuildTagGroup`（中）+ 双按钮（右）。
- **Responsive**: `<640px` 上下堆叠，`CharacterArtwork` 全宽 `h-24`；`>=640px` 固定 `w-44 h-24`。

### `HOME-009` `SectionHeader` & `HOME-010` `WebHomepage`
- **Component IDs**: `HOME-009` / `HOME-010`
- **Purpose**: `SectionHeader` 统领「机制百科精选与工作台直达」区块；`WebHomepage` 整合 `DesktopAppShell`（7 Web 路由 + `<768px` 底部导航）与 `WorkspaceGrid`（左热门基石直达 + 中央 `GameTabs` 可筛选真实百科词条 + 右官方数据核验摘要 `ResizablePanel` + 右收藏夹快捷栏 / `1024×768` Drawer）。
- **Interaction & A11y**: `GameTabs` 支持 `ArrowLeft`/`ArrowRight` 键盘切类并即时过滤 `/wiki/[slug]` 卡片；所有交互元素无横向溢出且保留全部既有链接可达性。

---

## 4. 独立插画资产清单（`public/assets/home/`）

- `season-portal-art.svg` — 星界观测门廊背景插画
- `entry-skills-art.svg` — 技能宝石与闪电法术能量插画
- `entry-items-art.svg` — 古典流金头盔暗金装备插画
- `entry-wiki-art.svg` — 机制典籍与星象符文插画
- `featured-sorceress-art.svg` — 风暴编织者星界雷电角色插画
