"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { RefreshCw, WifiOff } from "lucide-react";
import { PWA_DATA_VERSION } from "@/domain/pwa";

function subscribeOnlineStatus(callback: () => void): () => void {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOfflineSnapshot(): boolean {
  return typeof navigator !== "undefined" ? !navigator.onLine : false;
}

function getServerOfflineSnapshot(): boolean {
  return false;
}

/**
 * Registers the versioned PWA Service Worker (`/sw.js`), displays an offline indicator
 * when disconnected, and prompts users to apply updated versions when a new SW installs.
 */
export function PwaRegistrar() {
  const isOffline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOfflineSnapshot,
    getServerOfflineSnapshot
  );
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    const forceEnable = window.location.search.includes("pwa=1");
    if (process.env.NODE_ENV !== "production" && !forceEnable) {
      return;
    }

    let cancelled = false;
    let refreshing = false;

    const handleControllerChange = () => {
      if (!refreshing) {
        refreshing = true;
        window.location.reload();
      }
    };

    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);

    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((registration) => {
        if (cancelled) return;
        if (registration.waiting) {
          setWaitingWorker(registration.waiting);
        }
        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (
              !cancelled &&
              installing.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              setWaitingWorker(installing);
            }
          });
        });
      })
      .catch(() => {
        // Silently ignore registration errors in unsupported or private browser contexts
      });

    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
    };
  }, []);

  if (!isOffline && !waitingWorker) {
    return null;
  }

  return (
    <div className="border-b border-zinc-800 bg-zinc-900/95 px-4 py-2 text-xs">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        {isOffline ? (
          <div data-testid="pwa-offline-banner" className="flex items-center gap-2 text-amber-300">
            <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>当前处于离线模式，正在使用本地缓存（数据版本：{PWA_DATA_VERSION}）。</span>
          </div>
        ) : null}

        {waitingWorker ? (
          <div data-testid="pwa-update-banner" className="flex items-center gap-2 text-emerald-300">
            <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>检测到新版 POE2 离线数据与界面。</span>
            <button
              type="button"
              onClick={() => waitingWorker.postMessage({ type: "SKIP_WAITING" })}
              className="rounded border border-emerald-400/50 bg-emerald-500/20 px-2 py-0.5 font-medium text-emerald-200 hover:bg-emerald-500/30"
            >
              立即刷新更新
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
