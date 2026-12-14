const CACHE_PREFIX = "poe2-wiki-";
const CACHE_NAME = "poe2-wiki-1.7.0-poe2-1.0.0-r7";
const DATA_VERSION = "poe2-1.0.0-r7";

const PRECACHE_URLS = [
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

function isCacheablePathname(pathname) {
  return (
    pathname === "/" ||
    pathname === "/mechanics" ||
    pathname === "/classes" ||
    pathname === "/skills" ||
    pathname === "/items" ||
    pathname === "/search" ||
    pathname === "/passive-tree" ||
    pathname === "/api/classes" ||
    pathname === "/api/skills" ||
    pathname === "/api/items" ||
    pathname === "/api/passive-tree/official" ||
    pathname === "/api/passive-tree/ascendancies" ||
    pathname === "/api/search/index" ||
    pathname === "/manifest.webmanifest" ||
    pathname.startsWith("/wiki/") ||
    pathname.startsWith("/classes/") ||
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/icons/")
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => Promise.allSettled(PRECACHE_URLS.map((u) => cache.add(u))))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  const payload = event.data;
  if (!payload || typeof payload !== "object") return;
  if (payload.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
  if (payload.type === "GET_CACHE_VERSION" && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ cacheName: CACHE_NAME, dataVersion: DATA_VERSION });
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !isCacheablePathname(url.pathname)) {
    return;
  }

  // Network-first for HTML page navigations so latest SSR content arrives when online
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match("/")))
    );
    return;
  }

  // Stale-while-revalidate for versioned static assets & official JSON APIs
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
