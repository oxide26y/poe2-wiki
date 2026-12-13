"use client";

import { useSyncExternalStore } from "react";
import { ChevronUp } from "lucide-react";

const SCROLL_SHOW_THRESHOLD_PX = 320;

function subscribeScroll(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener("scroll", onStoreChange, { passive: true });
  return () => {
    window.removeEventListener("scroll", onStoreChange);
  };
}

function getScrollVisibleSnapshot(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return window.scrollY > SCROLL_SHOW_THRESHOLD_PX;
}

/**
 * Low-distraction floating back-to-top circular bronze/gold control.
 * Automatically avoids the mobile bottom navigation bar.
 */
export function BackToTopButton() {
  const visible = useSyncExternalStore(subscribeScroll, getScrollVisibleSnapshot, () => false);

  if (!visible) {
    return null;
  }

  return (
    <button
      type="button"
      data-testid="floating-back-to-top"
      aria-label="返回顶部"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-20 right-4 md:bottom-8 md:right-8 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#d3bc8e]/50 bg-[#1e1e24]/90 text-[#d3bc8e] shadow-lg backdrop-blur transition-all hover:border-[#e6d2aa] hover:bg-[#2b2417] hover:text-[#e6d2aa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d3bc8e]"
    >
      <ChevronUp className="h-5 w-5" aria-hidden />
    </button>
  );
}
