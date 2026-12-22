"use client";

import * as React from "react";
import Link from "next/link";
import { Bookmark, Home, RotateCcw, Sparkles } from "lucide-react";
import {
  DesktopAppShell,
  FavoriteBuildItem,
  FavoriteEquipmentItem,
  FavoritePassivePlanItem,
  FavoritesPanel,
  FavoritesTabs,
  GameBadge,
  OrnateButton,
  OrnatePanel,
  SectionHeader,
} from "@/design-system";
import {
  addFavorite,
  createEmptyFavoritesStore,
  DEMO_FAVORITE_ITEMS,
  getFavoriteCounts,
  type FavoriteBuild,
  type FavoriteCategory,
  type FavoriteEquipment,
  type FavoritePassivePlan,
  type FavoritesStore,
} from "@/domain/favorites";

const SHOWCASE_NAV_LINKS = [
  { label: "总览", href: "/design-system" },
  { label: "UI Kit", href: "/design-system/ui-kit" },
  { label: "首页组件", href: "/design-system/home" },
  { label: "天赋树", href: "/design-system/passive-tree" },
  { label: "工作台", href: "/design-system/workspace" },
  { label: "收藏夹", href: "/design-system/favorites", active: true },
] as const;

const SEED_TIMESTAMP = "2026-12-22T00:00:00.000Z";

function createSeededStore(): FavoritesStore {
  let store = createEmptyFavoritesStore();
  for (const item of DEMO_FAVORITE_ITEMS.builds) {
    store = addFavorite(store, "builds", { ...item, addedAt: SEED_TIMESTAMP });
  }
  for (const item of DEMO_FAVORITE_ITEMS.equipment) {
    store = addFavorite(store, "equipment", { ...item, addedAt: SEED_TIMESTAMP });
  }
  for (const item of DEMO_FAVORITE_ITEMS.passivePlans) {
    store = addFavorite(store, "passivePlans", { ...item, addedAt: SEED_TIMESTAMP });
  }
  return store;
}

const STANDALONE_BUILDS: FavoriteBuild[] = DEMO_FAVORITE_ITEMS.builds.map((item) => ({
  ...item,
  tags: [...(item.tags ?? [])],
  addedAt: SEED_TIMESTAMP,
}));

const STANDALONE_EQUIPMENT: FavoriteEquipment[] = DEMO_FAVORITE_ITEMS.equipment.map((item) => ({
  ...item,
  rarity: item.rarity ?? "rare",
  mods: [...(item.mods ?? [])],
  addedAt: SEED_TIMESTAMP,
}));

const STANDALONE_PLANS: FavoritePassivePlan[] = DEMO_FAVORITE_ITEMS.passivePlans.map((item) => ({
  ...item,
  routeColor: item.routeColor ?? "a",
  keystones: [...(item.keystones ?? [])],
  addedAt: SEED_TIMESTAMP,
}));

export function FavoritesShowcase() {
  const [store, setStore] = React.useState<FavoritesStore>(() => createSeededStore());
  const [activeTab, setActiveTab] = React.useState<FavoriteCategory>("builds");
  const [standaloneTab, setStandaloneTab] = React.useState<FavoriteCategory>("passivePlans");
  const [lastSelectedLabel, setLastSelectedLabel] = React.useState<string | null>(null);

  const counts = React.useMemo(() => getFavoriteCounts(store), [store]);

  return (
    <DesktopAppShell
      activeHref="/passive-tree"
      maxWidth="2560"
      headerProps={{
        eyebrow: "DESIGN SYSTEM SHOWCASE · SHOW-011",
        title: "收藏夹组件规范（Favorites System）",
        subtitle:
          "264px 桌面收藏侧栏 · BD / 装备 / 天赋方案三分类紧凑标签 · Zod 校验与 localStorage 持久化",
        badgeText: "poe2wiki.favorites.v1",
      }}
      footerProps={{
        versionLabel: "Design System Showcase · SHOW-011 · Favorites Panel",
      }}
    >
      <div data-testid="show-011" className="min-w-0 space-y-6">
        {/* Compact Showcase Breadcrumb */}
        <nav
          aria-label="设计系统 Showcase 导航"
          className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)]/70 bg-[var(--ds-bg-panel)] px-3.5 py-2"
        >
          <div className="flex flex-wrap items-center gap-1.5 ds-type-caption text-[var(--ds-text-muted)]">
            <Home className="h-3.5 w-3.5 text-[var(--ds-gold-primary)]" aria-hidden="true" />
            <Link href="/design-system" className="hover:text-[var(--ds-gold-bright)]">
              设计系统总览
            </Link>
            <span>/</span>
            <Link href="/design-system/ui-kit" className="hover:text-[var(--ds-gold-bright)]">
              UI Kit
            </Link>
            <span>/</span>
            <span className="font-medium text-[var(--ds-gold-bright)]">SHOW-011 收藏夹组件</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {SHOWCASE_NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  "active" in item && item.active
                    ? "rounded-[var(--ds-radius-xs)] border border-[var(--ds-gold-primary)] bg-[var(--ds-bg-elevated)] px-2 py-0.5 ds-type-caption font-medium text-[var(--ds-gold-bright)]"
                    : "rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-2 py-0.5 ds-type-caption text-[var(--ds-text-secondary)] hover:border-[var(--ds-gold-border)] hover:text-[var(--ds-gold-bright)]"
                }
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>

        {/* 1. Interactive 264px FavoritesPanel + FavoritesTabs */}
        <section aria-label="交互式收藏面板与窄栏适配" className="space-y-4">
          <SectionHeader
            title="1. FavoritesPanel（264px 桌面侧栏）与 FavoritesTabs 紧凑标签"
            subtitle="FAV-001 ~ FAV-002 · 验证 264px 窄栏内「BD / 装备 / 天赋方案」三标签完整显示无裁切，支持空态、添加示例与移除"
            badgeText={`共 ${counts.builds + counts.equipment + counts.passivePlans} 项`}
            icon={<Bookmark className="h-4 w-4" />}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[264px_minmax(0,1fr)] items-start">
            <FavoritesPanel
              store={store}
              onStoreChange={setStore}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              enableDemoTrigger
              onSelectBuild={(item) => setLastSelectedLabel(`已选中 BD：${item.title}`)}
              onSelectEquipment={(item) => setLastSelectedLabel(`已选中装备：${item.name}`)}
              onSelectPassivePlan={(item) => setLastSelectedLabel(`已选中天赋方案：${item.name}`)}
              maxHeight={360}
            />

            <div className="min-w-0 space-y-4">
              <OrnatePanel
                title="交互状态控制与 264px 标签宽容度验证"
                subtitle="快速切换空态/预置数据，验证 FavoritesTabs 在 264px 容器中的表现"
                padding="md"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <OrnateButton
                      variant="primary"
                      size="xs"
                      leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                      onClick={() => setStore(createSeededStore())}
                    >
                      填充全部示例（6 项）
                    </OrnateButton>
                    <OrnateButton
                      variant="secondary"
                      size="xs"
                      leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                      onClick={() => setStore(createEmptyFavoritesStore())}
                    >
                      清空以预览 EmptyState
                    </OrnateButton>
                    {lastSelectedLabel ? (
                      <GameBadge tone="gold" size="sm">
                        {lastSelectedLabel}
                      </GameBadge>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="w-[264px] max-w-full space-y-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-base)] p-3">
                      <div className="ds-type-caption text-[var(--ds-text-muted)]">
                        264px 窄栏 · Gold 色调
                      </div>
                      <FavoritesTabs
                        value={standaloneTab}
                        onValueChange={setStandaloneTab}
                        counts={{ builds: 12, equipment: 8, passivePlans: 4 }}
                        tone="gold"
                      />
                    </div>

                    <div className="w-[264px] max-w-full space-y-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-base)] p-3">
                      <div className="ds-type-caption text-[var(--ds-text-muted)]">
                        264px 窄栏 · Cyan 色调
                      </div>
                      <FavoritesTabs
                        value={standaloneTab}
                        onValueChange={setStandaloneTab}
                        counts={{ builds: 3, equipment: 5, passivePlans: 2 }}
                        tone="cyan"
                      />
                    </div>
                  </div>
                </div>
              </OrnatePanel>
            </div>
          </div>
        </section>

        {/* 2. Standalone Item Cards: Build / Equipment / Passive Plan */}
        <section aria-label="三类收藏项卡片独立展示" className="space-y-4">
          <SectionHeader
            title="2. 三类收藏项独立卡片（FAV-003 ~ FAV-005）"
            subtitle="FavoriteBuildItem · FavoriteEquipmentItem（稀有度左边框与色值） · FavoritePassivePlanItem（路线色标与点数）"
            badgeText="3 种卡片形态"
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <OrnatePanel title="FavoriteBuildItem（FAV-003）" subtitle="构筑收藏卡" padding="sm">
              <div className="space-y-2">
                {STANDALONE_BUILDS.map((item) => (
                  <FavoriteBuildItem
                    key={item.id}
                    item={item}
                    onSelect={(selected) => setLastSelectedLabel(`BD：${selected.title}`)}
                    onRemove={(id) => setLastSelectedLabel(`移除按钮预览（静态卡片）：${id}`)}
                  />
                ))}
              </div>
            </OrnatePanel>

            <OrnatePanel
              title="FavoriteEquipmentItem（FAV-004）"
              subtitle="装备稀有度卡"
              padding="sm"
            >
              <div className="space-y-2">
                {STANDALONE_EQUIPMENT.map((item) => (
                  <FavoriteEquipmentItem
                    key={item.id}
                    item={item}
                    onSelect={(selected) => setLastSelectedLabel(`装备：${selected.name}`)}
                  />
                ))}
              </div>
            </OrnatePanel>

            <OrnatePanel
              title="FavoritePassivePlanItem（FAV-005）"
              subtitle="天赋方案路线卡"
              padding="sm"
            >
              <div className="space-y-2">
                {STANDALONE_PLANS.map((item) => (
                  <FavoritePassivePlanItem
                    key={item.id}
                    item={item}
                    onSelect={(selected) => setLastSelectedLabel(`方案：${selected.name}`)}
                  />
                ))}
              </div>
            </OrnatePanel>
          </div>
        </section>
      </div>
    </DesktopAppShell>
  );
}
