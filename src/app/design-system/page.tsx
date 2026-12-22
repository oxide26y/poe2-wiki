import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Layers, Palette, Shield, Sparkles } from "lucide-react";
import {
  AstralEmblem,
  DESKTOP_COLOR_TOKENS,
  DESKTOP_TYPOGRAPHY_SCALE,
  GameBadge,
  GothicBackground,
  MagicGlow,
  MetalDivider,
  OrnateFrame,
  OrnatePanel,
  SurfaceTexture,
  Tag,
} from "@/design-system";
import { ShowcaseShell } from "@/design-system/showcase/showcase-shell";

export const metadata: Metadata = {
  title: "设计系统总览 · PoE2 Wiki Desktop V1.0",
  description:
    "PoE2 Wiki Desktop Design System V1.0（SHOW-001）总览与全套 Showcase 路由导航，统一暗黑幻想 × 古典暗金 × 星界魔法视觉语言。",
};

const OVERVIEW_METRICS = [
  { label: "色彩 Token", value: `${DESKTOP_COLOR_TOKENS.length}`, detail: "7 大色组 · --ds-*" },
  {
    label: "字体阶梯",
    value: `${DESKTOP_TYPOGRAPHY_SCALE.length}`,
    detail: "Cinzel / Sans / Mono",
  },
  { label: "装饰原语", value: "8", detail: "DEC-001 – DEC-008" },
  { label: "基础与工作台组件", value: "50+", detail: "8 大 UI Kit 分组" },
] as const;

const SHOWCASE_CARDS = [
  {
    id: "SHOW-002",
    href: "/design-system/tokens",
    title: "Tokens 设计变量",
    summary: "26 项色彩变量、9 级字号阶梯、间距/圆角/阴影/断点与 PoE2 路线/稀有度游戏色。",
    tags: ["TOKEN-001..010", "--ds-*"],
  },
  {
    id: "SHOW-003",
    href: "/design-system/decorations",
    title: "装饰系统 Decorations",
    summary: "雕花边框、金属折角、分割线、星盘徽记、矢量纹理、哥特背景、星界光晕与插画遮罩。",
    tags: ["DEC-001..008", "SVG"],
  },
  {
    id: "SHOW-004",
    href: "/design-system/buttons",
    title: "按钮体系 Buttons",
    summary: "OrnateButton 5 变体 × 4 尺寸 × 6 交互态与 IconButton 方形工具栏按钮矩阵。",
    tags: ["UI-001", "UI-002"],
  },
  {
    id: "SHOW-005",
    href: "/design-system/forms",
    title: "表单控件 Forms",
    summary: "Input、SearchInput、暗黑键盘 Select、路线色 Checkbox 与 RadioGroup 联动演示。",
    tags: ["UI-003..007", "A11y"],
  },
  {
    id: "SHOW-006",
    href: "/design-system/navigation",
    title: "导航组件 Navigation",
    summary:
      "DesktopSidebar 144/64px 切换、DesktopHeader、GlobalSearch、GameTabs 与 DropdownMenu。",
    tags: ["LAYOUT-002..006", "UI-008/015"],
  },
  {
    id: "SHOW-007",
    href: "/design-system/panels",
    title: "面板与反馈 Panels",
    summary:
      "OrnatePanel、Dialog、Drawer、Tooltip、Skeleton、Toast、ScrollArea、Empty/ErrorState。",
    tags: ["UI-011..020", "Overlays"],
  },
  {
    id: "SHOW-008",
    href: "/design-system/home",
    title: "Web PC 首页模板 Home",
    summary: "赛季 Hero 横幅、精选 BD 横幅与六大数据库入口卡片网格完整预览。",
    tags: ["HOME-001..011"],
  },
  {
    id: "SHOW-009",
    href: "/design-system/passive-tree",
    title: "天赋树舞台 Passive Tree",
    summary: "TreeCanvasStage、CanvasToolbar 与 MiniMap 交互画布壳层展示。",
    tags: ["TREE-001..003"],
  },
  {
    id: "SHOW-010",
    href: "/design-system/workspace",
    title: "构筑规划工作台 Workspace",
    summary: "多路线对比表格、方案侧栏、预算造价概览与可拖拽四区工作台。",
    tags: ["PLAN-001..008"],
  },
  {
    id: "SHOW-011",
    href: "/design-system/favorites",
    title: "收藏夹系统 Favorites",
    summary: "BD、天赋路线与装备三类收藏标签页及高密度条目卡片。",
    tags: ["FAV-001..005"],
  },
  {
    id: "SHOW-013",
    href: "/design-system/ui-kit",
    title: "八大 UI Kit 完整索引",
    summary: "一屏总览 Foundations 到 Favorites 八大组件家族及全部实时样本入口。",
    tags: ["8 Groups", "Full Index"],
  },
] as const;

const SPRINT_LINKS = [
  { href: "/design-system/sprint-01", label: "Sprint 01 · Tokens & Decorations" },
  { href: "/design-system/sprint-02", label: "Sprint 02 · Base Components" },
  { href: "/design-system/sprint-03", label: "Sprint 03 · Layout Shell" },
  { href: "/design-system/sprint-04", label: "Sprint 04 · Web Homepage" },
  { href: "/design-system/sprint-05", label: "Sprint 05 · Workbench & Favorites" },
] as const;

export default function DesignSystemOverviewPage() {
  return (
    <ShowcaseShell
      title="PoE2 Wiki · Desktop Design System V1.0"
      subtitle="暗黑幻想 × 古典暗金 × 星界魔法 × 哥特建筑工作台视觉语言与组件总览"
      showId="SHOW-001"
      badgeText={`${SHOWCASE_CARDS.length + 1} 展示路由`}
      testId="show-001"
    >
      {/* Hero Banner */}
      <OrnateFrame variant="astral" padding="lg" cornerSize="md" as="section" className="relative">
        <GothicBackground variant="hero" />
        <MagicGlow tone="arcane-purple" intensity="medium" position="top-right" />
        <MagicGlow tone="gold" intensity="subtle" position="bottom-left" />
        <SurfaceTexture pattern="astral-chart" opacity={0.18} />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <GameBadge tone="gold" diamond>
                Web First · Desktop V1.0
              </GameBadge>
              <GameBadge tone="arcane">单一 Next.js 代码库</GameBadge>
              <GameBadge tone="cyan">零外部运行时依赖</GameBadge>
            </div>
            <h2 className="ds-type-hero font-bold text-[var(--ds-gold-bright)]">
              流放之路 2 · Web PC 百科与构筑工作台设计系统
            </h2>
            <p className="ds-type-body text-[var(--ds-text-secondary)]">
              本系统以深空黑蓝（
              <code className="ds-type-numeric text-[var(--ds-gold-bright)]">--ds-bg-base</code>
              ）为画布、古铜暗金（
              <code className="ds-type-numeric text-[var(--ds-gold-primary)]">
                --ds-gold-primary
              </code>
              ）为骨架、星界紫青为路线焦点，统一覆盖 1024px–2560px+ 桌面工作台与 &lt;768px
              移动浏览器。
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/design-system/ui-kit"
                className="inline-flex h-10 items-center gap-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-primary)] bg-[var(--ds-gold-dark)]/90 px-4 text-sm font-semibold text-[var(--ds-gold-bright)] transition-all hover:border-[var(--ds-gold-bright)] hover:shadow-[var(--ds-glow-gold)]"
              >
                <Layers className="h-4 w-4" />
                浏览八大 UI Kit 总索引
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/design-system/tokens"
                className="inline-flex h-10 items-center gap-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-card)] px-4 text-sm font-medium text-[var(--ds-text-primary)] transition-colors hover:border-[var(--ds-gold-primary)] hover:bg-[var(--ds-bg-hover)] hover:text-[var(--ds-gold-bright)]"
              >
                <Palette className="h-4 w-4 text-[var(--ds-gold-primary)]" />
                检查 Tokens 变量
              </Link>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-center">
            <AstralEmblem size="lg" glow decorative={false} label="PoE2 Wiki 星盘徽记" />
          </div>
        </div>
      </OrnateFrame>

      {/* Metrics Strip */}
      <section aria-label="设计系统规模指标" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {OVERVIEW_METRICS.map((metric) => (
          <OrnateFrame key={metric.label} variant="plain" padding="md" corners={false}>
            <div className="space-y-1">
              <div className="ds-type-caption text-[var(--ds-text-muted)]">{metric.label}</div>
              <div className="ds-type-page ds-type-numeric font-bold text-[var(--ds-gold-bright)]">
                {metric.value}
              </div>
              <div className="ds-type-caption text-[var(--ds-text-secondary)]">{metric.detail}</div>
            </div>
          </OrnateFrame>
        ))}
      </section>

      {/* Showcase Directory */}
      <section aria-labelledby="showcase-directory-heading" className="space-y-4">
        <div className="space-y-2">
          <h2
            id="showcase-directory-heading"
            className="ds-type-section font-semibold text-[var(--ds-gold-bright)]"
          >
            全套 Showcase 展示页导航（SHOW-002 – SHOW-013）
          </h2>
          <MetalDivider variant="star" label="Foundations · Components · Page Templates" />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {SHOWCASE_CARDS.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-gold-primary)] rounded-[var(--ds-radius-sm)]"
            >
              <OrnateFrame
                variant="ornate"
                padding="md"
                cornerSize="sm"
                className="h-full transition-colors group-hover:border-[var(--ds-gold-primary)]"
              >
                <div className="flex h-full flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <GameBadge tone="gold" size="sm">
                        {card.id}
                      </GameBadge>
                      <ArrowRight className="h-4 w-4 text-[var(--ds-gold-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--ds-gold-bright)]" />
                    </div>
                    <h3 className="ds-type-panel font-semibold text-[var(--ds-text-primary)] group-hover:text-[var(--ds-gold-bright)]">
                      {card.title}
                    </h3>
                    <p className="ds-type-small text-[var(--ds-text-secondary)]">{card.summary}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {card.tags.map((tag) => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                  </div>
                </div>
              </OrnateFrame>
            </Link>
          ))}
        </div>
      </section>

      {/* Architecture Principles & Sprint Archives */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <OrnatePanel
          variant="plain"
          title="三大视觉与工程原则"
          subtitle="暗黑幻想氛围 × 信息工具效率"
          className="lg:col-span-2"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3 space-y-1.5">
              <Sparkles className="h-4 w-4 text-[var(--ds-gold-primary)]" />
              <div className="ds-type-small font-semibold text-[var(--ds-text-primary)]">
                受控金属与光效
              </div>
              <p className="ds-type-caption text-[var(--ds-text-secondary)]">
                雕花框与星界光晕仅用于焦点、英雄横幅与激活路线，高密度数据表保持清晰克制。
              </p>
            </div>
            <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3 space-y-1.5">
              <Compass className="h-4 w-4 text-[var(--ds-route-a)]" />
              <div className="ds-type-small font-semibold text-[var(--ds-text-primary)]">
                全端单一路由契约
              </div>
              <p className="ds-type-caption text-[var(--ds-text-secondary)]">
                复用现有 7 个 Web 路由，桌面 144/64px 侧栏与移动端底部导航共享同一套语义模型。
              </p>
            </div>
            <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3 space-y-1.5">
              <Shield className="h-4 w-4 text-[var(--ds-arcane-purple)]" />
              <div className="ds-type-small font-semibold text-[var(--ds-text-primary)]">
                严格 Token 隔离
              </div>
              <p className="ds-type-caption text-[var(--ds-text-secondary)]">
                全部样式通过 <code className="text-[var(--ds-gold-bright)]">--ds-*</code> CSS
                变量驱动，零硬编码旧色值，全键盘焦点环达标。
              </p>
            </div>
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="plain"
          title="Sprint 独立验收页归档"
          subtitle="保留 Sprint 01–05 回归基线路由"
        >
          <div className="flex flex-col gap-2">
            {SPRINT_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-3 py-2 text-xs text-[var(--ds-text-secondary)] transition-colors hover:border-[var(--ds-gold-border)] hover:bg-[var(--ds-bg-hover)] hover:text-[var(--ds-gold-bright)]"
              >
                <span>{item.label}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            ))}
          </div>
        </OrnatePanel>
      </div>
    </ShowcaseShell>
  );
}
