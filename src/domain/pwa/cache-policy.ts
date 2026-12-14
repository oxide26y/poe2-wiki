export const PWA_APP_VERSION = "1.7.0" as const;
export const PWA_DATA_VERSION = "poe2-1.0.0-r7" as const;
export const PWA_CACHE_PREFIX = "poe2-wiki-" as const;
export const PWA_CACHE_NAME = `${PWA_CACHE_PREFIX}${PWA_APP_VERSION}-${PWA_DATA_VERSION}` as const;

export const PWA_PRECACHE_PATHS: readonly string[] = [
  "/",
  "/mechanics",
  "/classes",
  "/skills",
  "/items",
  "/search",
  "/passive-tree",
  "/icons/icon-192.svg",
  "/icons/icon-512.svg",
];

const CACHEABLE_EXACT_PATHS = new Set<string>([
  "/",
  "/mechanics",
  "/classes",
  "/skills",
  "/items",
  "/search",
  "/passive-tree",
  "/api/classes",
  "/api/skills",
  "/api/items",
  "/api/passive-tree/official",
  "/api/passive-tree/ascendancies",
  "/api/search/index",
  "/manifest.webmanifest",
]);

/** Return true if a CacheStorage bucket belongs to an older POE2 Wiki version and must be purged. */
export function shouldPurgeCacheName(cacheName: string): boolean {
  return cacheName.startsWith(PWA_CACHE_PREFIX) && cacheName !== PWA_CACHE_NAME;
}

/** Determine whether a same-origin pathname is eligible for offline Service Worker caching. */
export function isCacheablePublicPath(pathname: string): boolean {
  if (CACHEABLE_EXACT_PATHS.has(pathname)) {
    return true;
  }
  return (
    pathname.startsWith("/wiki/") ||
    pathname.startsWith("/classes/") ||
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/icons/")
  );
}
