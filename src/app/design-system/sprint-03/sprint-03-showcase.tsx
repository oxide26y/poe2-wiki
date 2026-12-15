"use client";

import React, { useState } from "react";
import { Compass, Layers, Route, Sparkles, Star } from "lucide-react";
import {
  BrandLogo,
  DesktopAppShell,
  DesktopFooter,
  DesktopHeader,
  DesktopMain,
  DesktopSidebar,
  GameBadge,
  GlobalSearch,
  OrnateButton,
  OrnatePanel,
  ResizablePanel,
  SidebarNavItem,
  Tag,
  WEB_NAV_ITEMS,
  WorkspaceGrid,
} from "@/design-system";

const ROUTE_PRESETS = [
  {
    id: "route-a",
    name: "方案 A · 暴击闪电最短路径",
    points: 18,
    dps: "+34.2%",
    color: "var(--ds-route-a)",
  },
  {
    id: "route-b",
    name: "方案 B · 能量护盾续航向",
    points: 21,
    dps: "+26.8%",
    color: "var(--ds-route-b)",
  },
  {
    id: "route-c",
    name: "方案 C · 图腾双倍触发分支",
    points: 19,
    dps: "+31.0%",
    color: "var(--ds-route-c)",
  },
  {
    id: "route-d",
    name: "方案 D · 开荒过渡低投入",
    points: 14,
    dps: "+19.5%",
    color: "var(--ds-route-d)",
  },
];

const FAVORITE_BUILDS = [
  { name: "风暴编织者 · 电弧导雷", tag: "Sorceress", updated: "0.1.1" },
  { name: "祈求者 · 冰霜掌法武僧", tag: "Monk", updated: "0.1.1" },
  { name: "古灵军团 · 爆破箭矢流", tag: "Mercenary", updated: "0.1.0" },
];

export function Sprint03Showcase() {
  const [activeHref, setActiveHref] = useState("/");
  const [compactSidebar, setCompactSidebar] = useState(false);
  const [searchQuery, setSearchQuery] = useState("Stormweaver");
  const [lastSubmitted, setLastSubmitted] = useState("/search?q=Stormweaver");
  const [analysisWidth, setAnalysisWidth] = useState(248);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState("route-a");

  const activeNav = WEB_NAV_ITEMS.find((item) => item.href === activeHref) ?? WEB_NAV_ITEMS[0];

  return (
    <div data-testid="layout-001">
      <DesktopAppShell
        activeHref={activeHref}
        compactSidebar={compactSidebar}
        onCompactSidebarChange={setCompactSidebar}
        onNavigate={(href) => setActiveHref(href)}
        headerProps={{
          title: "Web PC Layout Shell & Workbench Grid",
          subtitle: `${activeNav.label} (${activeNav.href}) · ${activeNav.description}`,
          eyebrow: "SPRINT 03 · WEB PC V1.0",
          badgeText: `${WEB_NAV_ITEMS.length} 真实 Web 路由`,
          searchProps: {
            value: searchQuery,
            onValueChange: setSearchQuery,
            onSearch: (q) => setLastSubmitted(q ? `/search?q=${encodeURIComponent(q)}` : "/search"),
            hintText: "支持 Enter 或点击搜索触发 /search?q= 查询",
          },
          actions: (
            <OrnateButton
              size="sm"
              variant="secondary"
              leftIcon={<Compass className="h-3.5 w-3.5" />}
              onClick={() => setActiveHref("/passive-tree")}
            >
              跳转天赋树
            </OrnateButton>
          ),
        }}
        footerProps={{
          versionLabel: "PoE2 Wiki · Web PC V1.0 · Sprint 03",
        }}
      >
        <div className="flex flex-col gap-5">
          {/* Sprint 03 Showcase Controls + Live Telemetry */}
          <div className="flex flex-col gap-3 rounded-sm border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] p-3 md:flex-row md:items-center md:justify-between">
            <div
              data-testid="layout-telemetry"
              className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4"
            >
              <div className="text-xs text-[var(--ds-text-secondary)]">
                当前激活路由：
                <strong className="ml-1 text-[var(--ds-gold-bright)]">
                  {activeNav.label} ({activeNav.href})
                </strong>
              </div>
              <div className="text-xs text-[var(--ds-text-secondary)]">
                PC 侧栏模式：
                <strong className="ml-1 text-[var(--ds-gold-bright)]">
                  {compactSidebar ? "紧凑 64px" : "标准 144px"}
                </strong>
              </div>
              <div className="text-xs text-[var(--ds-text-secondary)]">
                最近搜索请求：
                <strong className="ml-1 text-[var(--ds-route-a)]">{lastSubmitted}</strong>
              </div>
              <div className="text-xs text-[var(--ds-text-secondary)]">
                分析面板宽度：
                <strong className="ml-1 text-[var(--ds-gold-bright)]">{analysisWidth}px</strong>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <OrnateButton
                size="sm"
                variant="secondary"
                onClick={() => setCompactSidebar((prev) => !prev)}
              >
                {compactSidebar ? "展开 PC 侧栏 (144px)" : "收起 PC 侧栏 (64px)"}
              </OrnateButton>
              <OrnateButton size="sm" variant="primary" onClick={() => setFavoritesOpen(true)}>
                打开收藏 Drawer
              </OrnateButton>
            </div>
          </div>

          {/* LAYOUT-008 + LAYOUT-009: Four-Zone Workbench Grid */}
          <div data-testid="layout-008">
            <WorkspaceGrid
              routeSidebarTitle="构筑路线预设"
              routeSidebar={
                <div className="flex flex-col gap-2">
                  {ROUTE_PRESETS.map((preset) => {
                    const active = selectedPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setSelectedPreset(preset.id)}
                        className={`flex flex-col gap-1 rounded-sm border p-2.5 text-left transition-colors ${
                          active
                            ? "border-[var(--ds-gold-border)] bg-[var(--ds-bg-elevated)]"
                            : "border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] hover:bg-[var(--ds-bg-hover)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: preset.color }}
                          />
                          <span className="ds-type-small flex-1 truncate font-medium text-[var(--ds-text-primary)]">
                            {preset.name}
                          </span>
                        </div>
                        <div className="ds-type-caption flex items-center justify-between text-[var(--ds-text-muted)]">
                          <span>{preset.points} 点</span>
                          <span className="text-[var(--ds-success)]">{preset.dps}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              }
              analysisTitle="属性增量分析"
              analysisWidth={analysisWidth}
              onAnalysisWidthChange={setAnalysisWidth}
              analysisPanel={
                <div data-testid="layout-009" className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between border-b border-[var(--ds-border-subtle)] pb-2">
                    <span className="ds-type-caption text-[var(--ds-text-muted)]">当前宽度</span>
                    <GameBadge tone="arcane" size="sm">
                      {analysisWidth}px
                    </GameBadge>
                  </div>
                  <div className="flex flex-col gap-1.5 text-xs">
                    <div className="flex justify-between text-[var(--ds-text-secondary)]">
                      <span>闪电法术伤害</span>
                      <span className="ds-type-numeric text-[var(--ds-gold-bright)]">+142%</span>
                    </div>
                    <div className="flex justify-between text-[var(--ds-text-secondary)]">
                      <span>法术暴击率</span>
                      <span className="ds-type-numeric text-[var(--ds-route-a)]">+85%</span>
                    </div>
                    <div className="flex justify-between text-[var(--ds-text-secondary)]">
                      <span>最大能量护盾</span>
                      <span className="ds-type-numeric text-[var(--ds-route-b)]">+64%</span>
                    </div>
                    <div className="flex justify-between text-[var(--ds-text-secondary)]">
                      <span>抗性上限补充</span>
                      <span className="ds-type-numeric text-[var(--ds-success)]">+18%</span>
                    </div>
                  </div>
                  <p className="ds-type-caption text-[var(--ds-text-muted)]">
                    桌面端可拖拽左侧分隔条或聚焦后按 ← / → 微调面板宽度（200px–360px）。
                  </p>
                </div>
              }
              favoritesTitle="收藏与构筑库"
              favoritesOpen={favoritesOpen}
              onFavoritesOpenChange={setFavoritesOpen}
              favoritesPanel={
                <div className="flex flex-col gap-2">
                  {FAVORITE_BUILDS.map((build) => (
                    <div
                      key={build.name}
                      className="rounded-sm border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-2.5"
                    >
                      <div className="flex items-center gap-1.5">
                        <Star className="h-3.5 w-3.5 shrink-0 text-[var(--ds-gold-primary)]" />
                        <span className="ds-type-small truncate font-medium text-[var(--ds-text-primary)]">
                          {build.name}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between">
                        <Tag>{build.tag}</Tag>
                        <span className="ds-type-caption text-[var(--ds-text-muted)]">
                          v{build.updated}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              }
              toolbarEnd={
                <div className="flex items-center gap-2">
                  <Route className="h-4 w-4 text-[var(--ds-gold-primary)]" />
                  <span className="ds-type-small text-[var(--ds-text-secondary)]">
                    四区工作台网格（宽屏 4 区并排 · 1024px 与移动端自动切换 Drawer）
                  </span>
                </div>
              }
            >
              <OrnatePanel
                title="中央交互画布舞台"
                subtitle="支持流式自适应至 2560px+ 超宽屏幕"
                padding="md"
                className="h-full min-h-[260px]"
              >
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Tag active>Web PC Canvas</Tag>
                    <Tag>当前方案：{selectedPreset.toUpperCase()}</Tag>
                    <Tag>路由：{activeNav.href}</Tag>
                  </div>
                  <div className="rounded-sm border border-dashed border-[var(--ds-gold-border)]/70 bg-[var(--ds-bg-input)] p-5 text-center">
                    <Sparkles className="mx-auto h-6 w-6 text-[var(--ds-gold-primary)]" />
                    <p className="ds-type-card mt-2 text-[var(--ds-text-primary)]">
                      Canvas 2D 天赋树与百科内容承载区
                    </p>
                    <p className="ds-type-small mt-1 text-[var(--ds-text-muted)]">
                      单一 Next.js Web 代码库同时服务 PC
                      桌面浏览器（1024px–2560px+）与移动端浏览器（&lt;768px）。
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ds-text-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-[var(--ds-gold-muted)]" />
                      LAYOUT-007 DesktopMain + LAYOUT-008 WorkspaceGrid
                    </span>
                    <span>min-w-0 · 零横向溢出</span>
                  </div>
                </div>
              </OrnatePanel>
            </WorkspaceGrid>
          </div>

          {/* Isolated Specimen Cards ensuring LAYOUT-001..010 direct inspectability across all viewports */}
          <OrnatePanel
            title="Sprint 03 布局组件逐项索引（LAYOUT-001..010）"
            subtitle="以下索引卡在所有断点均可见，用于独立回归检查每个组件符号与边界样式"
            padding="md"
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              <div
                data-testid="layout-002"
                className="rounded-sm border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3"
              >
                <div className="ds-type-caption text-[var(--ds-gold-primary)]">
                  LAYOUT-002 · DesktopSidebar
                </div>
                <p className="ds-type-small mt-1 text-[var(--ds-text-secondary)]">
                  PC 侧栏保留全部 {WEB_NAV_ITEMS.length} 个 Web 路由，支持 144px / 64px
                  切换；&lt;768px 自动切换底部导航。
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {WEB_NAV_ITEMS.map((item) => (
                    <Tag key={item.href} active={item.href === activeHref}>
                      {item.label}
                    </Tag>
                  ))}
                </div>
              </div>

              <div
                data-testid="layout-003"
                className="rounded-sm border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3"
              >
                <div className="ds-type-caption text-[var(--ds-gold-primary)]">
                  LAYOUT-003 · SidebarNavItem
                </div>
                <div className="mt-2 flex flex-col gap-1.5">
                  <SidebarNavItem
                    item={WEB_NAV_ITEMS[6]}
                    active
                    onNavigate={(href) => setActiveHref(href)}
                  />
                  <SidebarNavItem
                    item={WEB_NAV_ITEMS[4]}
                    onNavigate={(href) => setActiveHref(href)}
                  />
                </div>
              </div>

              <div
                data-testid="layout-004"
                className="flex flex-col items-start justify-between rounded-sm border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3"
              >
                <div className="ds-type-caption text-[var(--ds-gold-primary)]">
                  LAYOUT-004 · BrandLogo
                </div>
                <div className="mt-2 flex items-center gap-6">
                  <BrandLogo href="" />
                  <BrandLogo href="" compact />
                </div>
              </div>

              <div
                data-testid="layout-005"
                className="rounded-sm border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3"
              >
                <div className="ds-type-caption text-[var(--ds-gold-primary)]">
                  LAYOUT-005 · DesktopHeader
                </div>
                <div className="mt-2 overflow-hidden rounded-sm border border-[var(--ds-border-subtle)]">
                  <DesktopHeader
                    title="紧凑顶栏样本"
                    subtitle="112px 氛围横幅"
                    eyebrow="SPECIMEN"
                    badgeText=""
                    showSearch={false}
                    className="min-h-[76px]"
                  />
                </div>
              </div>

              <div
                data-testid="layout-006"
                className="rounded-sm border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3"
              >
                <div className="ds-type-caption text-[var(--ds-gold-primary)]">
                  LAYOUT-006 · GlobalSearch
                </div>
                <div className="mt-2">
                  <GlobalSearch
                    value={searchQuery}
                    onValueChange={setSearchQuery}
                    onSearch={(q) =>
                      setLastSubmitted(q ? `/search?q=${encodeURIComponent(q)}` : "/search")
                    }
                    actionLabel="搜索"
                  />
                </div>
              </div>

              <div
                data-testid="layout-007"
                className="rounded-sm border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3"
              >
                <div className="ds-type-caption text-[var(--ds-gold-primary)]">
                  LAYOUT-007 · DesktopMain
                </div>
                <div className="mt-2 rounded-sm border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-base)]">
                  <DesktopMain padded={false} maxWidth="1440" className="p-3">
                    <p className="ds-type-small text-[var(--ds-text-secondary)]">
                      弹性主舞台容器（maxWidth=2560/1920/1440/fluid，overflow-x-clip）。
                    </p>
                  </DesktopMain>
                </div>
              </div>

              <div
                data-testid="layout-010"
                className="rounded-sm border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3 md:col-span-2 xl:col-span-3"
              >
                <div className="ds-type-caption mb-2 text-[var(--ds-gold-primary)]">
                  LAYOUT-010 · DesktopFooter（独立页脚样本与 GGG 非官方版权说明）
                </div>
                <DesktopFooter
                  onNavigate={(href) => setActiveHref(href)}
                  className="rounded-sm border border-[var(--ds-border-subtle)] pb-4"
                />
              </div>
            </div>
          </OrnatePanel>
        </div>

        <div className="sr-only" aria-hidden="true">
          {typeof DesktopSidebar}
          {typeof ResizablePanel}
        </div>
      </DesktopAppShell>
    </div>
  );
}
