import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  addFavorite,
  createEmptyFavoritesStore,
  DEMO_FAVORITE_ITEMS,
  FAVORITES_STORAGE_KEY,
  getFavoriteCounts,
  hasFavorite,
  loadFavorites,
  parseFavoritesStore,
  removeFavorite,
  saveFavorites,
  serializeFavoritesStore,
  type FavoritesStorageLike,
} from "@/domain/favorites";
import {
  FavoriteBuildItem,
  FavoriteEquipmentItem,
  FavoritePassivePlanItem,
  FavoritesPanel,
  FavoritesTabs,
} from "@/design-system/favorites";

const ROOT = process.cwd();
const FAVORITES_DS_DIR = path.join(ROOT, "src", "design-system", "favorites");

function createMemoryStorage(initial: Record<string, string> = {}): FavoritesStorageLike & {
  dump: () => Record<string, string>;
} {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    dump: () => Object.fromEntries(map.entries()),
  };
}

describe("Desktop Design System V1.0 — Favorites Store & Panel (FAV-001..008)", () => {
  it("uses canonical localStorage key poe2wiki.favorites.v1 and supports add/remove/dedupe/hasFavorite", () => {
    expect(FAVORITES_STORAGE_KEY).toBe("poe2wiki.favorites.v1");

    let store = createEmptyFavoritesStore();
    expect(getFavoriteCounts(store)).toEqual({ builds: 0, equipment: 0, passivePlans: 0 });

    store = addFavorite(store, "builds", {
      id: "bd-storm",
      title: "电弧风暴编织者",
      className: "女巫",
      ascendancy: "风暴编织者",
      tags: ["感电", "护盾"],
      patch: "PoE2 1.0",
    });
    expect(hasFavorite(store, "builds", "bd-storm")).toBe(true);
    expect(hasFavorite(store, "builds", "missing")).toBe(false);

    // Deduplicate by id and update entry in place at front
    store = addFavorite(store, "builds", {
      id: "bd-storm",
      title: "电弧风暴编织者（终局版）",
      className: "女巫",
      ascendancy: "风暴编织者",
      tags: ["感电", "护盾", "终局"],
      patch: "PoE2 1.0",
    });
    expect(store.builds).toHaveLength(1);
    expect(store.builds[0]?.title).toBe("电弧风暴编织者（终局版）");

    store = addFavorite(store, "equipment", DEMO_FAVORITE_ITEMS.equipment[0]);
    store = addFavorite(store, "passivePlans", DEMO_FAVORITE_ITEMS.passivePlans[0]);
    expect(getFavoriteCounts(store)).toEqual({ builds: 1, equipment: 1, passivePlans: 1 });

    store = removeFavorite(store, "builds", "bd-storm");
    expect(hasFavorite(store, "builds", "bd-storm")).toBe(false);
    expect(getFavoriteCounts(store)).toEqual({ builds: 0, equipment: 1, passivePlans: 1 });
  });

  it("rejects invalid item payloads via Zod validation", () => {
    const store = createEmptyFavoritesStore();
    expect(() =>
      addFavorite(store, "builds", {
        id: "   ",
        title: "无效构筑",
        className: "女巫",
      })
    ).toThrow();
  });

  it("persists to localStorage and recovers cleanly from SSR and corrupt JSON", () => {
    // SSR safety (window is undefined in Node Vitest)
    expect(loadFavorites()).toEqual(createEmptyFavoritesStore());
    expect(saveFavorites(createEmptyFavoritesStore())).toBe(false);

    // Corrupt JSON & schema mismatch fallbacks
    expect(parseFavoritesStore(null)).toEqual(createEmptyFavoritesStore());
    expect(parseFavoritesStore("")).toEqual(createEmptyFavoritesStore());
    expect(parseFavoritesStore("{not valid json")).toEqual(createEmptyFavoritesStore());
    expect(parseFavoritesStore('{"version":99,"builds":[]}')).toEqual(createEmptyFavoritesStore());
    expect(parseFavoritesStore('{"builds":"oops","equipment":[],"passivePlans":[]}')).toEqual(
      createEmptyFavoritesStore()
    );

    const corruptStorage = createMemoryStorage({
      [FAVORITES_STORAGE_KEY]: "{broken-json",
    });
    expect(loadFavorites(corruptStorage)).toEqual(createEmptyFavoritesStore());

    // Round-trip persistence
    let store = createEmptyFavoritesStore();
    store = addFavorite(store, "builds", DEMO_FAVORITE_ITEMS.builds[0]);
    store = addFavorite(store, "equipment", DEMO_FAVORITE_ITEMS.equipment[0]);
    store = addFavorite(store, "passivePlans", DEMO_FAVORITE_ITEMS.passivePlans[0]);

    const storage = createMemoryStorage();
    expect(saveFavorites(store, storage)).toBe(true);
    expect(storage.dump()[FAVORITES_STORAGE_KEY]).toBe(serializeFavoritesStore(store));

    const reloaded = loadFavorites(storage);
    expect(reloaded.builds).toHaveLength(1);
    expect(reloaded.equipment).toHaveLength(1);
    expect(reloaded.passivePlans).toHaveLength(1);
    expect(reloaded.builds[0]?.id).toBe(DEMO_FAVORITE_ITEMS.builds[0].id);

    // Throwing storage guard
    const failingStorage: FavoritesStorageLike = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(loadFavorites(failingStorage)).toEqual(createEmptyFavoritesStore());
    expect(saveFavorites(store, failingStorage)).toBe(false);
  });

  it("renders FavoritesTabs with BD / 装备 / 天赋方案 and live counts", () => {
    const html = renderToStaticMarkup(
      React.createElement(FavoritesTabs, {
        value: "equipment",
        onValueChange: () => {},
        counts: { builds: 2, equipment: 4, passivePlans: 1 },
      })
    );

    expect(html).toContain("BD");
    expect(html).toContain("(2)");
    expect(html).toContain("装备");
    expect(html).toContain("(4)");
    expect(html).toContain("天赋方案");
    expect(html).toContain("(1)");
  });

  it("renders FavoritesPanel in empty and populated states across all 3 categories", () => {
    const emptyHtml = renderToStaticMarkup(
      React.createElement(FavoritesPanel, {
        store: createEmptyFavoritesStore(),
        activeTab: "builds",
      })
    );

    expect(emptyHtml).toContain('data-testid="favorites-panel"');
    expect(emptyHtml).toContain("--ds-favorites-width,264px");
    expect(emptyHtml).toContain("ds-scrollbar");
    expect(emptyHtml).toContain("暂无收藏 BD");
    expect(emptyHtml).toContain("添加示例");

    let populated = createEmptyFavoritesStore();
    populated = addFavorite(populated, "builds", DEMO_FAVORITE_ITEMS.builds[0]);
    populated = addFavorite(populated, "equipment", DEMO_FAVORITE_ITEMS.equipment[0]);
    populated = addFavorite(populated, "passivePlans", DEMO_FAVORITE_ITEMS.passivePlans[0]);

    const buildsHtml = renderToStaticMarkup(
      React.createElement(FavoritesPanel, {
        store: populated,
        activeTab: "builds",
        onStoreChange: () => {},
      })
    );
    expect(buildsHtml).toContain(DEMO_FAVORITE_ITEMS.builds[0].title);
    expect(buildsHtml).toContain("移除收藏 BD");

    const equipHtml = renderToStaticMarkup(
      React.createElement(FavoritesPanel, {
        store: populated,
        activeTab: "equipment",
        onStoreChange: () => {},
      })
    );
    expect(equipHtml).toContain(DEMO_FAVORITE_ITEMS.equipment[0].name);
    expect(equipHtml).toContain("移除收藏装备");

    const planHtml = renderToStaticMarkup(
      React.createElement(FavoritesPanel, {
        store: populated,
        activeTab: "passivePlans",
        onStoreChange: () => {},
      })
    );
    expect(planHtml).toContain(DEMO_FAVORITE_ITEMS.passivePlans[0].name);
    expect(planHtml).toContain("68/80 点");
    expect(planHtml).toContain("移除收藏天赋方案");
  });

  it("exports all FAV-001..005 item components cleanly", () => {
    expect(FavoritesPanel).toBeDefined();
    expect(FavoritesTabs).toBeDefined();
    expect(FavoriteBuildItem).toBeDefined();
    expect(FavoriteEquipmentItem).toBeDefined();
    expect(FavoritePassivePlanItem).toBeDefined();
  });

  it("uses --ds-* tokens across all favorites component source files with zero legacy hex colors", () => {
    const expectedFiles = [
      "favorites-tabs.tsx",
      "favorite-build-item.tsx",
      "favorite-equipment-item.tsx",
      "favorite-passive-plan-item.tsx",
      "favorites-panel.tsx",
      "index.ts",
    ];

    for (const file of expectedFiles) {
      const fullPath = path.join(FAVORITES_DS_DIR, file);
      expect(fs.existsSync(fullPath)).toBe(true);
      const src = fs.readFileSync(fullPath, "utf8");
      if (file !== "index.ts") {
        expect(src).toMatch(/--ds-|GameTabs/);
      }
      expect(src).not.toMatch(/#111112|#1e1e24|#d3bc8e/i);
    }
  });
});
