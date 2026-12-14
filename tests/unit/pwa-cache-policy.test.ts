import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  PWA_APP_VERSION,
  PWA_CACHE_NAME,
  PWA_CACHE_PREFIX,
  PWA_DATA_VERSION,
  isCacheablePublicPath,
  shouldPurgeCacheName,
} from "@/domain/pwa";

describe("PWA versioned cache policy & SW parity (v1.1.0)", () => {
  it("builds deterministic versioned cache name including app & game data version", () => {
    expect(PWA_CACHE_NAME).toBe(`${PWA_CACHE_PREFIX}${PWA_APP_VERSION}-${PWA_DATA_VERSION}`);
    expect(PWA_CACHE_NAME).toBe("poe2-wiki-1.7.0-poe2-1.0.0-r7");
  });

  it("purges stale poe2-wiki-* caches while preserving current cache and unrelated buckets", () => {
    expect(shouldPurgeCacheName("poe2-wiki-1.0.0-poe2-1.0.0-r1")).toBe(true);
    expect(shouldPurgeCacheName("poe2-wiki-1.1.0-poe2-1.0.0-r2")).toBe(true);
    expect(shouldPurgeCacheName("poe2-wiki-1.3.0-poe2-1.0.0-r3")).toBe(true);
    expect(shouldPurgeCacheName("poe2-wiki-1.4.0-poe2-1.0.0-r4")).toBe(true);
    expect(shouldPurgeCacheName("poe2-wiki-1.5.0-poe2-1.0.0-r5")).toBe(true);
    expect(shouldPurgeCacheName("poe2-wiki-1.6.0-poe2-1.0.0-r6")).toBe(true);
    expect(shouldPurgeCacheName("poe2-wiki-1.0.0")).toBe(true);
    expect(shouldPurgeCacheName(PWA_CACHE_NAME)).toBe(false);
    expect(shouldPurgeCacheName("other-app-cache-v1")).toBe(false);
  });

  it("restricts offline caching to eligible public routes, assets, and official JSON endpoints", () => {
    expect(isCacheablePublicPath("/")).toBe(true);
    expect(isCacheablePublicPath("/mechanics")).toBe(true);
    expect(isCacheablePublicPath("/classes")).toBe(true);
    expect(isCacheablePublicPath("/skills")).toBe(true);
    expect(isCacheablePublicPath("/items")).toBe(true);
    expect(isCacheablePublicPath("/classes/warrior")).toBe(true);
    expect(isCacheablePublicPath("/wiki/energy-shield")).toBe(true);
    expect(isCacheablePublicPath("/api/classes")).toBe(true);
    expect(isCacheablePublicPath("/api/skills")).toBe(true);
    expect(isCacheablePublicPath("/api/items")).toBe(true);
    expect(isCacheablePublicPath("/api/passive-tree/official")).toBe(true);
    expect(isCacheablePublicPath("/api/passive-tree/ascendancies")).toBe(true);
    expect(isCacheablePublicPath("/api/search/index")).toBe(true);
    expect(isCacheablePublicPath("/_next/static/chunks/app.js")).toBe(true);
    expect(isCacheablePublicPath("/api/private/debug")).toBe(false);
  });

  it("keeps public/sw.js CACHE_NAME and DATA_VERSION synchronized with domain cache policy", () => {
    const swSource = fs.readFileSync(path.resolve(process.cwd(), "public/sw.js"), "utf8");
    expect(swSource).toContain(`const CACHE_NAME = "${PWA_CACHE_NAME}";`);
    expect(swSource).toContain(`const DATA_VERSION = "${PWA_DATA_VERSION}";`);
  });
});
