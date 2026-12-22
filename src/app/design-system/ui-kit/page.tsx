import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import {
  AstralEmblem,
  DESKTOP_COLOR_TOKENS,
  GameBadge,
  MetalDivider,
  OrnateFrame,
  OrnatePanel,
  Tag,
} from "@/design-system";
import { ShowcaseShell } from "@/design-system/showcase/showcase-shell";

export const metadata: Metadata = {
  title: "八大 UI Kit 总索引 · PoE2 Wiki Desktop V1.0",
  description:
    "PoE2 Wiki Desktop Design System V1.0（SHOW-013）八大 UI Kit 组件分组完整索引：Foundations、Decorations、Buttons & Forms、Navigation & Panels、Layout Shell、Homepage、Passive Tree & Planner、Favorites。",
};

interface UiKitGroup {
  number: string;
  key: string;
  title: string;
  enTitle: string;
  badgeTone: "gold" | "arcane" | "cyan" | "success";
  summary: string;
  components: readonly string[];
  routes: ReadonlyArray<{ href: string; label: string }>;
}

const UI_KIT_GROUPS: readonly UiKitGroup[] = [
  {
    number: "01",
    key: "foundations",
    title: "基础设计变量",
    enTitle: "Foundations",
    badgeTone: "gold",
    summary:
      "26 色 --ds-* 暗黑暗金变量、9 级字体阶梯、4px 间距、微圆角、阴影光晕、全端断点与 PoE2 游戏色。",
    components: [
      "DESKTOP_COLOR_TOKENS (26)",
      "DESKTOP_TYPOGRAPHY_SCALE (9)",
      "DESKTOP_SPACING_TOKENS",
      "DESKTOP_RADIUS_TOKENS",
      "DESKTOP_BREAKPOINTS",
      "DESKTOP_GAME_COLORS",
    ],
    routes: [
      { href: "/design-system/tokens", label: "SHOW-002 Tokens" },
      { href: "/design-system/sprint-01", label: "Sprint 01 基线" },
    ],
  },
  {
    number: "02",
    key: "decorations",
    title: "暗黑幻想装饰原语",
    enTitle: "Decorations",
    badgeTone: "arcane",
    summary: "8 项独立矢量与光影原语，提供雕花双线框、金属折角、星盘徽记、哥特背景与插画遮罩。",
    components: [
      "OrnateFrame",
      "CornerOrnament",
      "MetalDivider",
      "AstralEmblem",
      "SurfaceTexture",
      "GothicBackground",
      "MagicGlow",
      "ArtworkOverlay",
    ],
    routes: [{ href: "/design-system/decorations", label: "SHOW-003 Decorations" }],
  },
  {
    number: "03",
    key: "buttons-forms",
    title: "按钮与表单控件",
    enTitle: "Buttons & Forms",
    badgeTone: "gold",
    summary:
      "5 变体雕花按钮、工具栏图标按钮与全键盘可访问的输入、搜索、下拉选择、路线复选与单选组。",
    components: [
      "OrnateButton",
      "IconButton",
      "Input",
      "SearchInput",
      "Select",
      "Checkbox",
      "RadioGroup",
    ],
    routes: [
      { href: "/design-system/buttons", label: "SHOW-004 Buttons" },
      { href: "/design-system/forms", label: "SHOW-005 Forms" },
    ],
  },
  {
    number: "04",
    key: "navigation-panels",
    title: "导航、面板与反馈浮层",
    enTitle: "Navigation & Panels",
    badgeTone: "cyan",
    summary:
      "覆盖标签页、下拉菜单、徽章标签、雕花面板、弹窗抽屉、提示气泡、骨架屏、通知、滚动区与空错态。",
    components: [
      "GameTabs",
      "DropdownMenu",
      "GameBadge",
      "Tag",
      "OrnatePanel",
      "Dialog",
      "Drawer",
      "Tooltip",
      "Skeleton",
      "Toast",
      "ScrollArea",
      "EmptyState",
      "ErrorState",
    ],
    routes: [
      { href: "/design-system/navigation", label: "SHOW-006 Navigation" },
      { href: "/design-system/panels", label: "SHOW-007 Panels" },
    ],
  },
  {
    number: "05",
    key: "layout-shell",
    title: "全端布局壳层与工作台网格",
    enTitle: "Layout Shell",
    badgeTone: "gold",
    summary:
      "144/64px 桌面侧栏 + <768px 移动底部导航、112px 哥特顶栏、全局搜索与可拖拽四区工作台网格。",
    components: [
      "DesktopAppShell",
      "DesktopSidebar",
      "SidebarNavItem",
      "BrandLogo",
      "DesktopHeader",
      "GlobalSearch",
      "DesktopMain",
      "WorkspaceGrid",
      "ResizablePanel",
      "DesktopFooter",
    ],
    routes: [
      { href: "/design-system/navigation", label: "SHOW-006 Navigation" },
      { href: "/design-system/sprint-03", label: "Sprint 03 Shell" },
    ],
  },
  {
    number: "06",
    key: "homepage",
    title: "Web PC 首页内容模块",
    enTitle: "Homepage",
    badgeTone: "arcane",
    summary: "赛季 Hero 大横幅、精选 BD 横幅、职业原画氛围卡、快捷入口条与六大百科数据库入口网格。",
    components: [
      "WebHomepage",
      "SeasonHeroBanner",
      "SeasonBadge",
      "SeasonQuickLinks",
      "FeaturedBuildBanner",
      "BuildTagGroup",
      "CharacterArtwork",
      "SectionHeader",
      "DatabaseEntryGrid",
      "DatabaseEntryCard",
    ],
    routes: [
      { href: "/design-system/home", label: "SHOW-008 Home" },
      { href: "/design-system/sprint-04", label: "Sprint 04 Home" },
    ],
  },
  {
    number: "07",
    key: "passive-tree-planner",
    title: "天赋树舞台与多方案规划器",
    enTitle: "Passive Tree & Planner",
    badgeTone: "cyan",
    summary:
      "Canvas 2D 舞台壳层、缩放工具栏、小地图、路线对比表格、预算通货造价与本地持久化方案管理。",
    components: [
      "TreeCanvasStage",
      "CanvasToolbar",
      "MiniMap",
      "PlannerHeader",
      "PlannerTabs",
      "PlannerActions",
      "RouteSidebar",
      "RoutePlanCard",
      "RouteComparisonTable",
      "BudgetOverview",
      "CurrencyValue",
    ],
    routes: [
      { href: "/design-system/passive-tree", label: "SHOW-009 Passive Tree" },
      { href: "/design-system/workspace", label: "SHOW-010 Workspace" },
    ],
  },
  {
    number: "08",
    key: "favorites",
    title: "收藏夹与高密度条目卡",
    enTitle: "Favorites",
    badgeTone: "success",
    summary:
      "右侧常驻 / 1024px 抽屉化收藏工作区，支持构筑 BD、天赋路线方案与暗金装备三类收藏管理。",
    components: [
      "FavoritesPanel",
      "FavoritesTabs",
      "FavoriteBuildItem",
      "FavoritePassivePlanItem",
      "FavoriteEquipmentItem",
    ],
    routes: [
      { href: "/design-system/favorites", label: "SHOW-011 Favorites" },
      { href: "/design-system/sprint-05", label: "Sprint 05 Workbench" },
    ],
  },
] as const;

export default function DesignSystemUiKitPage() {
  const totalSymbols = UI_KIT_GROUPS.reduce((sum, group) => sum + group.components.length, 0);

  return (
    <ShowcaseShell
      title="八大 UI Kit 完整索引（SHOW-013）"
      subtitle="统一串联 Foundations、Decorations、Buttons & Forms、Navigation & Panels、Layout Shell、Homepage、Passive Tree & Planner 与 Favorites"
      showId="SHOW-013"
      badgeText={`8 Groups · ${totalSymbols} Symbols`}
      testId="show-013"
    >
      {/* Top Summary Strip */}
      <OrnateFrame variant="astral" padding="md" cornerSize="md">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <GameBadge tone="gold" diamond>
                Desktop V1.0 · Complete Inventory
              </GameBadge>
              <GameBadge tone="cyan">{DESKTOP_COLOR_TOKENS.length} Color Tokens</GameBadge>
              <GameBadge tone="success">8 / 8 UI Kit Groups Ready</GameBadge>
            </div>
            <h2 className="ds-type-section font-bold text-[var(--ds-gold-bright)]">
              PoE2 Wiki 八大 UI Kit 组件家族总览
            </h2>
            <p className="ds-type-small max-w-3xl text-[var(--ds-text-secondary)]">
              每个分组均对应独立的交互展示页与真实 `@/design-system`
              组件导出，支持从设计变量逐层下钻到页面级工作台模板。
            </p>
          </div>
          <AstralEmblem size="md" glow className="shrink-0 self-start md:self-center" />
        </div>
      </OrnateFrame>

      <MetalDivider variant="diamond" label="UI Kit Groups 01 – 08" />

      {/* Eight UI Kit Groups Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {UI_KIT_GROUPS.map((group) => (
          <OrnatePanel
            key={group.key}
            variant={group.number === "01" || group.number === "07" ? "featured" : "ornate"}
            title={`Group ${group.number} · ${group.title}`}
            subtitle={group.enTitle}
            headerActions={
              <GameBadge tone={group.badgeTone} size="sm">
                {group.components.length} 项导出
              </GameBadge>
            }
            footer={
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 ds-type-caption text-[var(--ds-success)]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  已导出至 @/design-system
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {group.routes.map((route) => (
                    <Link
                      key={route.href}
                      href={route.href}
                      className="inline-flex items-center gap-1 rounded-[var(--ds-radius-xs)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-card)] px-2.5 py-1 text-xs font-medium text-[var(--ds-gold-bright)] transition-colors hover:border-[var(--ds-gold-primary)] hover:bg-[var(--ds-bg-hover)]"
                    >
                      {route.label}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  ))}
                </div>
              </div>
            }
            data-testid={`uikit-group-${group.number}`}
          >
            <div className="space-y-3">
              <p className="ds-type-small text-[var(--ds-text-secondary)]">{group.summary}</p>
              <div className="flex flex-wrap gap-1.5">
                {group.components.map((symbol) => (
                  <Tag key={symbol}>{symbol}</Tag>
                ))}
              </div>
            </div>
          </OrnatePanel>
        ))}
      </div>
    </ShowcaseShell>
  );
}
