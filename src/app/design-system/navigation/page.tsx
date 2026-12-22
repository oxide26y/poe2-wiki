"use client";

import * as React from "react";
import { Compass, Download, Shield, Sparkles, Trash2 } from "lucide-react";
import {
  BrandLogo,
  DesktopHeader,
  DesktopSidebar,
  DropdownMenu,
  GameBadge,
  GameTabs,
  GlobalSearch,
  OrnateButton,
  OrnatePanel,
  SidebarNavItem,
  WEB_NAV_ITEMS,
} from "@/design-system";
import { ShowcaseShell } from "@/design-system/showcase/showcase-shell";

export default function DesignSystemNavigationPage() {
  const [sidebarCompact, setSidebarCompact] = React.useState(false);
  const [activeRoute, setActiveRoute] = React.useState("/passive-tree");
  const [searchValue, setSearchValue] = React.useState("Stormweaver");
  const [lastQuery, setLastQuery] = React.useState("/search?q=Stormweaver");
  const [primaryTab, setPrimaryTab] = React.useState("tree");
  const [secondaryTab, setSecondaryTab] = React.useState("all");
  const [menuResult, setMenuResult] = React.useState("尚未触发菜单操作");

  const activeNav = WEB_NAV_ITEMS.find((item) => item.href === activeRoute) ?? WEB_NAV_ITEMS[0];

  return (
    <ShowcaseShell
      title="导航组件 Navigation（LAYOUT-002..006 / UI-008 / UI-015）"
      subtitle="DesktopSidebar、SidebarNavItem、BrandLogo、DesktopHeader、GlobalSearch、GameTabs 与 DropdownMenu"
      showId="SHOW-006"
      badgeText="7 Navigation Components"
      testId="show-006"
    >
      {/* DesktopSidebar + DesktopHeader Contained Specimen */}
      <OrnatePanel
        variant="ornate"
        title="LAYOUT-002 / LAYOUT-005 · DesktopSidebar + DesktopHeader 实景组合"
        subtitle="保留全部 7 个 Web 路由，支持 144px 标准与 64px 紧凑侧栏切换"
        headerActions={
          <OrnateButton
            size="xs"
            variant="secondary"
            onClick={() => setSidebarCompact((prev) => !prev)}
          >
            {sidebarCompact ? "切换为标准 144px" : "切换为紧凑 64px"}
          </OrnateButton>
        }
      >
        <div className="flex min-h-[360px] overflow-hidden rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)]/70 bg-[var(--ds-bg-base)]">
          <DesktopSidebar
            contained
            compact={sidebarCompact}
            onCompactChange={setSidebarCompact}
            activeHref={activeRoute}
            onNavigate={(href) => setActiveRoute(href)}
            className="flex!"
          />

          <div className="flex min-w-0 flex-1 flex-col">
            <DesktopHeader
              title={activeNav.label}
              subtitle={`${activeNav.href} · ${activeNav.description}`}
              eyebrow="SPECIMEN HEADER"
              badgeText={sidebarCompact ? "64px Compact" : "144px Expanded"}
              searchProps={{
                value: searchValue,
                onValueChange: setSearchValue,
                onSearch: (q) => setLastQuery(q ? `/search?q=${encodeURIComponent(q)}` : "/search"),
              }}
              actions={
                <OrnateButton
                  size="sm"
                  variant="primary"
                  leftIcon={<Compass className="h-3.5 w-3.5" />}
                  onClick={() => setActiveRoute("/passive-tree")}
                >
                  天赋树
                </OrnateButton>
              }
            />

            <div className="flex flex-1 flex-col justify-between gap-4 p-4">
              <div className="space-y-1.5">
                <div className="ds-type-small font-semibold text-[var(--ds-gold-bright)]">
                  当前激活路由：{activeNav.label}（{activeNav.href}）
                </div>
                <p className="ds-type-caption text-[var(--ds-text-secondary)]">
                  点击左侧 DesktopSidebar 任意路由项或顶部搜索框可实时观察导航联动。最近搜索目标：
                  <code className="ml-1 text-[var(--ds-route-a)]">{lastQuery}</code>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {WEB_NAV_ITEMS.map((item) => (
                  <OrnateButton
                    key={item.href}
                    size="xs"
                    variant={item.href === activeRoute ? "primary" : "ghost"}
                    onClick={() => setActiveRoute(item.href)}
                  >
                    {item.shortLabel}
                  </OrnateButton>
                ))}
              </div>
            </div>
          </div>
        </div>
      </OrnatePanel>

      {/* SidebarNavItem, BrandLogo, GlobalSearch */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <OrnatePanel
          variant="plain"
          title="LAYOUT-003 · SidebarNavItem"
          subtitle="展开态激活 / 默认态 / 64px 紧凑态对比"
        >
          <div className="space-y-2.5">
            <SidebarNavItem
              item={WEB_NAV_ITEMS[6]}
              active
              onNavigate={(href) => setActiveRoute(href)}
            />
            <SidebarNavItem item={WEB_NAV_ITEMS[4]} onNavigate={(href) => setActiveRoute(href)} />
            <div className="flex items-center gap-2 pt-1">
              <div className="w-12">
                <SidebarNavItem
                  item={WEB_NAV_ITEMS[0]}
                  active
                  compact
                  onNavigate={(href) => setActiveRoute(href)}
                />
              </div>
              <div className="w-12">
                <SidebarNavItem
                  item={WEB_NAV_ITEMS[5]}
                  compact
                  onNavigate={(href) => setActiveRoute(href)}
                />
              </div>
              <span className="ds-type-caption text-[var(--ds-text-muted)]">
                紧凑态（64px 图标模式）
              </span>
            </div>
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="plain"
          title="LAYOUT-004 · BrandLogo"
          subtitle="完整品牌锁标（带副标题）与紧凑徽记"
        >
          <div className="flex flex-wrap items-center justify-around gap-4 py-4">
            <div className="flex flex-col items-center gap-2">
              <BrandLogo href="" />
              <span className="ds-type-caption text-[var(--ds-text-muted)]">完整锁标</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <BrandLogo href="" compact />
              <span className="ds-type-caption text-[var(--ds-text-muted)]">紧凑徽记</span>
            </div>
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="plain"
          title="LAYOUT-006 · GlobalSearch"
          subtitle="支持 Enter 与按钮触发 /search?q= 语义检索"
        >
          <div className="space-y-3">
            <GlobalSearch
              value={searchValue}
              onValueChange={setSearchValue}
              onSearch={(q) => setLastQuery(q ? `/search?q=${encodeURIComponent(q)}` : "/search")}
              actionLabel="搜索"
              hintText="输入关键词后按 Enter 验证回调"
            />
            <div className="rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-3 py-2 text-xs">
              <span className="text-[var(--ds-text-muted)]">输出目标：</span>
              <code className="text-[var(--ds-route-a)]">{lastQuery}</code>
            </div>
          </div>
        </OrnatePanel>
      </div>

      {/* GameTabs & DropdownMenu */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <OrnatePanel
          variant="plain"
          title="UI-008 · GameTabs（键盘可切换标签页）"
          subtitle="支持 ArrowLeft / ArrowRight 焦点切换与 gold / cyan / arcane 高亮色调"
        >
          <div className="space-y-5">
            <GameTabs
              tone="cyan"
              value={primaryTab}
              onValueChange={setPrimaryTab}
              ariaLabel="天赋规划器主视图"
              items={[
                {
                  value: "tree",
                  label: "天赋树画布",
                  content: (
                    <p className="ds-type-small text-[var(--ds-text-secondary)]">
                      当前视图：主天赋树与 26 升华交互画布（青蓝高亮指示线）。
                    </p>
                  ),
                },
                {
                  value: "compare",
                  label: "路线对比",
                  count: 2,
                  content: (
                    <p className="ds-type-small text-[var(--ds-route-a)]">
                      当前视图：方案 A vs 方案 B 点数、差异节点与属性增益对照。
                    </p>
                  ),
                },
                {
                  value: "budget",
                  label: "预算造价",
                  count: 5,
                  content: (
                    <p className="ds-type-small text-[var(--ds-gold-primary)]">
                      当前视图：核心暗金与过渡装备造价概览。
                    </p>
                  ),
                },
              ]}
            />

            <GameTabs
              tone="gold"
              value={secondaryTab}
              onValueChange={setSecondaryTab}
              ariaLabel="数据库分类筛选"
              items={[
                {
                  value: "all",
                  label: "全部条目",
                  count: 148,
                  content: (
                    <p className="ds-type-caption text-[var(--ds-text-muted)]">
                      暗金色调标签页适用于百科首页与数据库列表筛选。
                    </p>
                  ),
                },
                {
                  value: "gems",
                  label: "技能宝石",
                  count: 64,
                  content: (
                    <p className="ds-type-caption text-[var(--ds-text-muted)]">
                      筛选主动技能、辅助宝石与精魂持续技能。
                    </p>
                  ),
                },
                {
                  value: "uniques",
                  label: "暗金装备",
                  count: 84,
                  content: (
                    <p className="ds-type-caption text-[var(--ds-text-muted)]">
                      筛选核心传奇装备与赛季限定掉落。
                    </p>
                  ),
                },
              ]}
            />
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="plain"
          title="UI-015 · DropdownMenu（暗黑下拉操作菜单）"
          subtitle="支持图标、分组分割线、危险项高亮与 Esc 关闭"
          headerActions={<GameBadge tone="gold">Menu</GameBadge>}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <DropdownMenu
                triggerLabel="构筑方案操作"
                items={[
                  {
                    id: "export",
                    label: "导出构筑 JSON",
                    icon: <Download className="h-3.5 w-3.5" />,
                    onSelect: () => setMenuResult("已触发：导出构筑 JSON"),
                  },
                  {
                    id: "duplicate",
                    label: "复制为方案 B",
                    icon: <Sparkles className="h-3.5 w-3.5" />,
                    onSelect: () => setMenuResult("已触发：复制为方案 B"),
                  },
                  {
                    id: "verify",
                    label: "校验节点连通性",
                    icon: <Shield className="h-3.5 w-3.5" />,
                    onSelect: () => setMenuResult("已触发：校验节点连通性"),
                  },
                  {
                    id: "delete",
                    label: "清空当前方案",
                    danger: true,
                    dividerBefore: true,
                    icon: <Trash2 className="h-3.5 w-3.5" />,
                    onSelect: () => setMenuResult("已触发：清空当前方案"),
                  },
                ]}
              />
              <span className="ds-type-caption text-[var(--ds-route-a)]">{menuResult}</span>
            </div>

            <p className="ds-type-caption text-[var(--ds-text-muted)]">
              菜单面板采用 <code className="text-[var(--ds-gold-bright)]">--ds-bg-elevated</code> 与{" "}
              <code className="text-[var(--ds-gold-bright)]">--ds-shadow-elevated</code>{" "}
              呈现浮层层级，支持键盘方向键与 Esc 关闭。
            </p>
          </div>
        </OrnatePanel>
      </div>
    </ShowcaseShell>
  );
}
