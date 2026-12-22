import { z } from "zod";

export const FAVORITES_STORAGE_KEY = "poe2wiki.favorites.v1" as const;
export const FAVORITES_STORE_VERSION = 1 as const;
export const MAX_FAVORITES_PER_CATEGORY = 60;

export const FavoriteCategorySchema = z.enum(["builds", "equipment", "passivePlans"]);
export type FavoriteCategory = z.infer<typeof FavoriteCategorySchema>;

export const FavoriteRouteColorSchema = z.enum(["a", "b", "c", "d"]);
export type FavoriteRouteColor = z.infer<typeof FavoriteRouteColorSchema>;

export const FavoriteEquipmentRaritySchema = z.enum(["normal", "magic", "rare", "unique"]);
export type FavoriteEquipmentRarity = z.infer<typeof FavoriteEquipmentRaritySchema>;

export const FavoriteBuildSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1).max(120),
  className: z.string().trim().min(1).max(60),
  ascendancy: z.string().trim().min(1).max(60).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(8).default([]),
  patch: z.string().trim().min(1).max(32).optional(),
  href: z.string().trim().min(1).max(240).optional(),
  notes: z.string().trim().min(1).max(300).optional(),
  addedAt: z.string().trim().min(1),
});

export const FavoriteEquipmentSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1).max(120),
  baseType: z.string().trim().min(1).max(80),
  slot: z.string().trim().min(1).max(40).optional(),
  rarity: FavoriteEquipmentRaritySchema.default("rare"),
  itemLevel: z.number().int().min(1).max(120).optional(),
  mods: z.array(z.string().trim().min(1).max(160)).max(8).default([]),
  href: z.string().trim().min(1).max(240).optional(),
  addedAt: z.string().trim().min(1),
});

export const FavoritePassivePlanSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1).max(120),
  ascendancy: z.string().trim().min(1).max(60).optional(),
  pointsUsed: z.number().int().min(0).max(300),
  pointBudget: z.number().int().min(0).max(300).optional(),
  routeColor: FavoriteRouteColorSchema.default("a"),
  keystones: z.array(z.string().trim().min(1).max(60)).max(12).default([]),
  shareCode: z.string().trim().min(1).max(512).optional(),
  href: z.string().trim().min(1).max(240).optional(),
  addedAt: z.string().trim().min(1),
});

export const FavoritesStoreSchema = z.object({
  version: z.literal(FAVORITES_STORE_VERSION).default(FAVORITES_STORE_VERSION),
  builds: z.array(FavoriteBuildSchema),
  equipment: z.array(FavoriteEquipmentSchema),
  passivePlans: z.array(FavoritePassivePlanSchema),
});

export type FavoriteBuild = z.infer<typeof FavoriteBuildSchema>;
export type FavoriteEquipment = z.infer<typeof FavoriteEquipmentSchema>;
export type FavoritePassivePlan = z.infer<typeof FavoritePassivePlanSchema>;
export type FavoritesStore = z.infer<typeof FavoritesStoreSchema>;

export type FavoriteBuildInput = Omit<z.input<typeof FavoriteBuildSchema>, "addedAt"> & {
  addedAt?: string;
};
export type FavoriteEquipmentInput = Omit<z.input<typeof FavoriteEquipmentSchema>, "addedAt"> & {
  addedAt?: string;
};
export type FavoritePassivePlanInput = Omit<
  z.input<typeof FavoritePassivePlanSchema>,
  "addedAt"
> & {
  addedAt?: string;
};

export interface FavoriteItemMap {
  builds: FavoriteBuild;
  equipment: FavoriteEquipment;
  passivePlans: FavoritePassivePlan;
}

export interface FavoriteItemInputMap {
  builds: FavoriteBuildInput;
  equipment: FavoriteEquipmentInput;
  passivePlans: FavoritePassivePlanInput;
}

export interface FavoritesStorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

/** Create a clean, empty FavoritesStore instance. */
export function createEmptyFavoritesStore(): FavoritesStore {
  return {
    version: FAVORITES_STORE_VERSION,
    builds: [],
    equipment: [],
    passivePlans: [],
  };
}

function resolveBrowserStorage(storage?: FavoritesStorageLike | null): FavoritesStorageLike | null {
  if (storage !== undefined) {
    return storage;
  }
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

function validateCategoryItem<K extends FavoriteCategory>(
  category: K,
  item: FavoriteItemInputMap[K]
): FavoriteItemMap[K] {
  const withTimestamp = {
    ...item,
    addedAt: item.addedAt?.trim() ? item.addedAt : new Date().toISOString(),
  };

  if (category === "builds") {
    return FavoriteBuildSchema.parse(withTimestamp) as FavoriteItemMap[K];
  }
  if (category === "equipment") {
    return FavoriteEquipmentSchema.parse(withTimestamp) as FavoriteItemMap[K];
  }
  return FavoritePassivePlanSchema.parse(withTimestamp) as FavoriteItemMap[K];
}

/** Parse serialized JSON into a validated FavoritesStore, falling back safely on corrupt input. */
export function parseFavoritesStore(raw: string | null | undefined): FavoritesStore {
  if (!raw || !raw.trim()) {
    return createEmptyFavoritesStore();
  }
  try {
    const parsedJson: unknown = JSON.parse(raw);
    const result = FavoritesStoreSchema.safeParse(parsedJson);
    if (!result.success) {
      return createEmptyFavoritesStore();
    }
    return {
      version: FAVORITES_STORE_VERSION,
      builds: result.data.builds.slice(0, MAX_FAVORITES_PER_CATEGORY),
      equipment: result.data.equipment.slice(0, MAX_FAVORITES_PER_CATEGORY),
      passivePlans: result.data.passivePlans.slice(0, MAX_FAVORITES_PER_CATEGORY),
    };
  } catch {
    return createEmptyFavoritesStore();
  }
}

/** Serialize a FavoritesStore into a validated JSON string for localStorage persistence. */
export function serializeFavoritesStore(store: FavoritesStore): string {
  const validated = FavoritesStoreSchema.parse({
    ...store,
    version: FAVORITES_STORE_VERSION,
    builds: store.builds.slice(0, MAX_FAVORITES_PER_CATEGORY),
    equipment: store.equipment.slice(0, MAX_FAVORITES_PER_CATEGORY),
    passivePlans: store.passivePlans.slice(0, MAX_FAVORITES_PER_CATEGORY),
  });
  return JSON.stringify(validated);
}

/** Add or deduplicate a favorite item within its category by `id` (newest first). */
export function addFavorite<K extends FavoriteCategory>(
  store: FavoritesStore,
  category: K,
  item: FavoriteItemInputMap[K]
): FavoritesStore {
  const validated = validateCategoryItem(category, item);
  const currentList = store[category] as Array<FavoriteItemMap[K]>;
  const nextList = [validated, ...currentList.filter((entry) => entry.id !== validated.id)].slice(
    0,
    MAX_FAVORITES_PER_CATEGORY
  );

  return {
    ...store,
    version: FAVORITES_STORE_VERSION,
    [category]: nextList,
  };
}

/** Remove a favorite item by `id` from the given category. */
export function removeFavorite(
  store: FavoritesStore,
  category: FavoriteCategory,
  id: string
): FavoritesStore {
  if (category === "builds") {
    return {
      ...store,
      builds: store.builds.filter((entry) => entry.id !== id),
    };
  }
  if (category === "equipment") {
    return {
      ...store,
      equipment: store.equipment.filter((entry) => entry.id !== id),
    };
  }
  return {
    ...store,
    passivePlans: store.passivePlans.filter((entry) => entry.id !== id),
  };
}

/** Check whether an item with `id` is already saved in `category`. */
export function hasFavorite(
  store: FavoritesStore,
  category: FavoriteCategory,
  id: string
): boolean {
  return store[category].some((entry) => entry.id === id);
}

/** Compute live per-category favorite counts for FavoritesTabs. */
export function getFavoriteCounts(store: FavoritesStore): Record<FavoriteCategory, number> {
  return {
    builds: store.builds.length,
    equipment: store.equipment.length,
    passivePlans: store.passivePlans.length,
  };
}

/** Load and validate FavoritesStore from localStorage with safe SSR & corrupt-JSON fallback. */
export function loadFavorites(
  storage?: FavoritesStorageLike | null,
  key: string = FAVORITES_STORAGE_KEY
): FavoritesStore {
  const resolved = resolveBrowserStorage(storage);
  if (!resolved) {
    return createEmptyFavoritesStore();
  }
  try {
    return parseFavoritesStore(resolved.getItem(key));
  } catch {
    return createEmptyFavoritesStore();
  }
}

/** Persist a validated FavoritesStore to localStorage with safe SSR & quota guards. */
export function saveFavorites(
  store: FavoritesStore,
  storage?: FavoritesStorageLike | null,
  key: string = FAVORITES_STORAGE_KEY
): boolean {
  const resolved = resolveBrowserStorage(storage);
  if (!resolved) {
    return false;
  }
  const parsed = FavoritesStoreSchema.safeParse({
    ...store,
    version: FAVORITES_STORE_VERSION,
  });
  if (!parsed.success) {
    return false;
  }
  try {
    resolved.setItem(key, JSON.stringify(parsed.data));
    return true;
  } catch {
    return false;
  }
}

/** Built-in deterministic example entries for interactive FavoritesPanel demo triggers. */
export const DEMO_FAVORITE_ITEMS: {
  builds: readonly FavoriteBuildInput[];
  equipment: readonly FavoriteEquipmentInput[];
  passivePlans: readonly FavoritePassivePlanInput[];
} = {
  builds: [
    {
      id: "demo-build-stormweaver",
      title: "电弧风暴编织者（示例）",
      className: "女巫",
      ascendancy: "风暴编织者",
      tags: ["感电", "能量护盾", "开荒"],
      patch: "PoE2 1.0",
      href: "/passive-tree",
    },
    {
      id: "demo-build-titan-slam",
      title: "泰坦余震重击（示例）",
      className: "战士",
      ascendancy: "泰坦",
      tags: ["护甲", "眩晕", "猛击"],
      patch: "PoE2 1.0",
      href: "/classes",
    },
  ],
  equipment: [
    {
      id: "demo-equip-astral-staff",
      name: "苍穹雷鸣法杖（示例）",
      baseType: "秘法长杖",
      slot: "双手武器",
      rarity: "rare",
      itemLevel: 82,
      mods: ["+4 闪电法术技能等级", "法术暴击率提高 86%", "施法速度提高 24%"],
      href: "/items",
    },
    {
      id: "demo-equip-es-chest",
      name: "虚空星纹法衣（示例）",
      baseType: "织星法袍",
      slot: "胸甲",
      rarity: "unique",
      itemLevel: 80,
      mods: ["最大能量护盾 +420", "全元素抗性 +24%"],
      href: "/items",
    },
  ],
  passivePlans: [
    {
      id: "demo-plan-es-crit",
      name: "护盾暴击主路线（示例）",
      ascendancy: "风暴编织者",
      pointsUsed: 68,
      pointBudget: 80,
      routeColor: "a",
      keystones: ["异能之灵", "心灵升华"],
      href: "/passive-tree",
    },
    {
      id: "demo-plan-armour-life",
      name: "血甲双防备用路线（示例）",
      ascendancy: "泰坦",
      pointsUsed: 74,
      pointBudget: 80,
      routeColor: "c",
      keystones: ["巨人血脉"],
      href: "/passive-tree",
    },
  ],
};
