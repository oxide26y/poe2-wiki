import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  BudgetOverview,
  CanvasToolbar,
  CurrencyValue,
  DEFAULT_BUDGET_CATEGORIES,
  FavoritesPanel,
  PlannerActions,
  PlannerHeader,
  PlannerTabs,
  RoutePlanCard,
  type PlannerTabKey,
  type RoutePlanRecord,
} from "@/design-system";
import {
  addFavorite,
  createEmptyFavoritesStore,
  DEMO_FAVORITE_ITEMS,
  type FavoriteCategory,
  type FavoritesStore,
} from "@/domain/favorites";

const SEED_TIMESTAMP = "2026-12-22T00:00:00.000Z";

const SAMPLE_PLAN: RoutePlanRecord = {
  id: "story-plan-a",
  name: "风暴编织者 · 92 级电球主线",
  colorSlot: "route-a",
  visible: true,
  ascendancyId: "stormweaver",
  startNodeId: "n_start_a",
  targetNodeIds: ["n_notable_1", "n_keystone_center"],
  pointBudget: 18,
  benefitWeights: {},
  notes: "兼顾施法速度与护盾上限",
  createdAt: SEED_TIMESTAMP,
  updatedAt: SEED_TIMESTAMP,
};

function createSeededFavorites(): FavoritesStore {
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

function WorkbenchModulesShowcase() {
  const [activeTab, setActiveTab] = React.useState<PlannerTabKey>("tree");
  const [zoom, setZoom] = React.useState(1);
  const [showLabels, setShowLabels] = React.useState(true);
  const [store, setStore] = React.useState<FavoritesStore>(() => createSeededFavorites());
  const [favTab, setFavTab] = React.useState<FavoriteCategory>("builds");

  return (
    <div className="space-y-6">
      <PlannerHeader
        title="天赋树规划工作台（Storybook Preview）"
        subtitle="验证 PlannerHeader、PlannerTabs、PlannerActions 与 CanvasToolbar 的桌面协同样式"
        activePlanName={SAMPLE_PLAN.name}
        allocatedPoints={14}
        pointBudget={18}
        actions={
          <PlannerActions
            onCreatePlan={() => undefined}
            onImportJson={() => undefined}
            onExportJson={() => undefined}
            onResetPlans={() => setZoom(1)}
          />
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <PlannerTabs value={activeTab} onValueChange={setActiveTab} />
        <CanvasToolbar
          zoom={zoom}
          showLabels={showLabels}
          orientation="horizontal"
          onZoomIn={() => setZoom((z) => Math.min(2, Number((z + 0.2).toFixed(2))))}
          onZoomOut={() => setZoom((z) => Math.max(0.4, Number((z - 0.2).toFixed(2))))}
          onResetView={() => setZoom(1)}
          onToggleLabels={() => setShowLabels((prev) => !prev)}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[320px_minmax(0,1fr)_280px]">
        <RoutePlanCard
          plan={SAMPLE_PLAN}
          isActive
          allocatedPoints={14}
          onSelect={() => undefined}
          onToggleVisibility={() => undefined}
          onRename={() => undefined}
          onDuplicate={() => undefined}
          onDelete={() => undefined}
        />

        <div className="space-y-4">
          <BudgetOverview categories={DEFAULT_BUDGET_CATEGORIES} />
          <div className="flex flex-wrap items-center gap-4 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] p-4">
            <CurrencyValue currency="divine" amount={12} />
            <CurrencyValue currency="exalted" amount={85} />
            <CurrencyValue currency="chaos" amount={240} />
          </div>
        </div>

        <FavoritesPanel
          store={store}
          onStoreChange={setStore}
          activeTab={favTab}
          onTabChange={setFavTab}
        />
      </div>
    </div>
  );
}

const meta: Meta<typeof WorkbenchModulesShowcase> = {
  title: "Design System/04 Workbench & Favorites",
  component: WorkbenchModulesShowcase,
};

export default meta;

type Story = StoryObj<typeof WorkbenchModulesShowcase>;

export const PlannerAndFavoritesWorkbench: Story = {};
