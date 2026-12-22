"use client";

import * as React from "react";
import { Plus, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { EmptyState, OrnateButton, OrnatePanel, ScrollArea } from "@/design-system/components";
import {
  addFavorite,
  createEmptyFavoritesStore,
  DEMO_FAVORITE_ITEMS,
  FAVORITES_STORAGE_KEY,
  getFavoriteCounts,
  parseFavoritesStore,
  removeFavorite,
  saveFavorites,
  type FavoriteBuild,
  type FavoriteCategory,
  type FavoriteEquipment,
  type FavoriteItemInputMap,
  type FavoritePassivePlan,
  type FavoritesStore,
} from "@/domain/favorites";
import { FavoriteBuildItem } from "./favorite-build-item";
import { FavoriteEquipmentItem } from "./favorite-equipment-item";
import { FavoritePassivePlanItem } from "./favorite-passive-plan-item";
import { FavoritesTabs } from "./favorites-tabs";

const SERVER_EMPTY_STORE = createEmptyFavoritesStore();
const localStoreListeners = new Set<() => void>();
const clientSnapshotCache = new Map<string, { raw: string | null; store: FavoritesStore }>();

function subscribeFavoritesStorage(listener: () => void): () => void {
  localStoreListeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      localStoreListeners.delete(listener);
    };
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || clientSnapshotCache.has(event.key)) {
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    localStoreListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getClientFavoritesSnapshot(storageKey: string): FavoritesStore {
  if (typeof window === "undefined") {
    return SERVER_EMPTY_STORE;
  }
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(storageKey);
  } catch {
    raw = null;
  }
  const cached = clientSnapshotCache.get(storageKey);
  if (cached && cached.raw === raw) {
    return cached.store;
  }
  const parsed = raw ? parseFavoritesStore(raw) : SERVER_EMPTY_STORE;
  clientSnapshotCache.set(storageKey, { raw, store: parsed });
  return parsed;
}

function notifyFavoritesStorageListeners() {
  for (const listener of localStoreListeners) {
    listener();
  }
}

export interface FavoritesPanelProps {
  title?: string;
  subtitle?: string;
  store?: FavoritesStore;
  initialStore?: FavoritesStore;
  onStoreChange?: (nextStore: FavoritesStore) => void;
  activeTab?: FavoriteCategory;
  onTabChange?: (category: FavoriteCategory) => void;
  onAddItem?: (
    category: FavoriteCategory
  ) => FavoriteItemInputMap[FavoriteCategory] | null | undefined | void;
  addItemLabel?: string;
  enableDemoTrigger?: boolean;
  onSelectBuild?: (item: FavoriteBuild) => void;
  onSelectEquipment?: (item: FavoriteEquipment) => void;
  onSelectPassivePlan?: (item: FavoritePassivePlan) => void;
  maxHeight?: number | string;
  storageKey?: string;
  framed?: boolean;
  className?: string;
}

const EMPTY_COPY: Record<FavoriteCategory, { title: string; description: string }> = {
  builds: {
    title: "暂无收藏 BD",
    description: "收藏常用的职业构筑方案，方便在工作台快速切换。",
  },
  equipment: {
    title: "暂无收藏装备",
    description: "保存关键底材与核心传奇装备，随时对照词缀要求。",
  },
  passivePlans: {
    title: "暂无天赋方案",
    description: "保存不同阶段的加点路线，对比点数与核心天赋差异。",
  },
};

/** FAV-001: 264px scrollable desktop collection panel with live category tabs, add/demo trigger, and localStorage persistence. */
export function FavoritesPanel({
  title = "收藏与构筑库",
  subtitle = "本地持久化 · BD / 装备 / 天赋方案",
  store: controlledStore,
  initialStore,
  onStoreChange,
  activeTab: controlledTab,
  onTabChange,
  onAddItem,
  addItemLabel = "收藏当前",
  enableDemoTrigger = true,
  onSelectBuild,
  onSelectEquipment,
  onSelectPassivePlan,
  maxHeight = 360,
  storageKey = FAVORITES_STORAGE_KEY,
  framed = true,
  className,
}: FavoritesPanelProps) {
  const isControlledStore = controlledStore !== undefined;
  const persistedStore = React.useSyncExternalStore(
    subscribeFavoritesStorage,
    () => getClientFavoritesSnapshot(storageKey),
    () => SERVER_EMPTY_STORE
  );
  const [uncontrolledFallbackStore, setUncontrolledFallbackStore] =
    React.useState<FavoritesStore | null>(() => initialStore ?? null);
  const [internalTab, setInternalTab] = React.useState<FavoriteCategory>("builds");
  const demoIndexRef = React.useRef<Record<FavoriteCategory, number>>({
    builds: 0,
    equipment: 0,
    passivePlans: 0,
  });

  const currentStore =
    controlledStore ?? uncontrolledFallbackStore ?? persistedStore ?? createEmptyFavoritesStore();
  const currentTab = controlledTab ?? internalTab;
  const counts = React.useMemo(() => getFavoriteCounts(currentStore), [currentStore]);
  const totalCount = counts.builds + counts.equipment + counts.passivePlans;

  function commitStore(nextStore: FavoritesStore) {
    if (!isControlledStore) {
      if (initialStore !== undefined) {
        setUncontrolledFallbackStore(nextStore);
      }
      saveFavorites(nextStore, undefined, storageKey);
      notifyFavoritesStorageListeners();
    }
    onStoreChange?.(nextStore);
  }

  function handleTabChange(nextTab: FavoriteCategory) {
    if (controlledTab === undefined) {
      setInternalTab(nextTab);
    }
    onTabChange?.(nextTab);
  }

  function handleAddDemo(category: FavoriteCategory) {
    const presets = DEMO_FAVORITE_ITEMS[category];
    const index = demoIndexRef.current[category] % presets.length;
    demoIndexRef.current[category] += 1;
    const candidate = presets[index];
    if (!candidate) return;
    const nextStore = addFavorite(currentStore, category, candidate);
    commitStore(nextStore);
  }

  function handleAddTrigger() {
    if (onAddItem) {
      const provided = onAddItem(currentTab);
      if (provided) {
        commitStore(addFavorite(currentStore, currentTab, provided));
      }
      return;
    }
    if (enableDemoTrigger) {
      handleAddDemo(currentTab);
    }
  }

  function handleRemove(category: FavoriteCategory, id: string) {
    commitStore(removeFavorite(currentStore, category, id));
  }

  const activeItems = currentStore[currentTab];
  const emptyMeta = EMPTY_COPY[currentTab];

  const actionButton =
    onAddItem || enableDemoTrigger ? (
      <OrnateButton
        variant="secondary"
        size="xs"
        leftIcon={
          onAddItem ? <Plus className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />
        }
        onClick={handleAddTrigger}
      >
        {onAddItem ? addItemLabel : "添加示例"}
      </OrnateButton>
    ) : null;

  const panelBody = (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="ds-type-caption ds-type-numeric text-[var(--ds-text-muted)]">
          共 {totalCount} 项收藏
        </span>
        <div className="flex items-center gap-1.5">
          {onAddItem && enableDemoTrigger ? (
            <OrnateButton
              variant="ghost"
              size="xs"
              leftIcon={<Sparkles className="h-3 w-3" />}
              onClick={() => handleAddDemo(currentTab)}
            >
              示例
            </OrnateButton>
          ) : null}
          {actionButton}
        </div>
      </div>

      <FavoritesTabs value={currentTab} onValueChange={handleTabChange} counts={counts} />

      <ScrollArea maxHeight={maxHeight} orientation="vertical">
        {activeItems.length === 0 ? (
          <EmptyState
            title={emptyMeta.title}
            description={emptyMeta.description}
            action={actionButton}
          />
        ) : (
          <div className="flex flex-col gap-2">
            {currentTab === "builds"
              ? currentStore.builds.map((build) => (
                  <FavoriteBuildItem
                    key={build.id}
                    item={build}
                    onSelect={onSelectBuild}
                    onRemove={(id) => handleRemove("builds", id)}
                  />
                ))
              : null}
            {currentTab === "equipment"
              ? currentStore.equipment.map((equip) => (
                  <FavoriteEquipmentItem
                    key={equip.id}
                    item={equip}
                    onSelect={onSelectEquipment}
                    onRemove={(id) => handleRemove("equipment", id)}
                  />
                ))
              : null}
            {currentTab === "passivePlans"
              ? currentStore.passivePlans.map((plan) => (
                  <FavoritePassivePlanItem
                    key={plan.id}
                    item={plan}
                    onSelect={onSelectPassivePlan}
                    onRemove={(id) => handleRemove("passivePlans", id)}
                  />
                ))
              : null}
          </div>
        )}
      </ScrollArea>
    </div>
  );

  if (!framed) {
    return (
      <div
        className={cn("w-[var(--ds-favorites-width,264px)] max-w-full min-w-0", className)}
        data-testid="favorites-panel"
      >
        {panelBody}
      </div>
    );
  }

  return (
    <OrnatePanel
      as="aside"
      title={title}
      subtitle={subtitle}
      padding="sm"
      className={cn("w-[var(--ds-favorites-width,264px)] max-w-full min-w-0", className)}
      data-testid="favorites-panel"
    >
      {panelBody}
    </OrnatePanel>
  );
}
