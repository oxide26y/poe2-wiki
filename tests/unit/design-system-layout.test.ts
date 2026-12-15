import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  BrandLogo,
  DesktopAppShell,
  DesktopFooter,
  DesktopHeader,
  DesktopMain,
  DesktopSidebar,
  GlobalSearch,
  ResizablePanel,
  SidebarNavItem,
  WEB_NAV_ITEMS,
  WorkspaceGrid,
} from "@/design-system";

const ROOT = process.cwd();
const LAYOUT_DIR = path.join(ROOT, "src", "design-system", "layout");

describe("Web PC Design System V1.0 — Sprint 03 Layout Shell (LAYOUT-001..010)", () => {
  it("exports all 10 Web PC layout components and WEB_NAV_ITEMS from @/design-system", () => {
    const exported = [
      DesktopAppShell,
      DesktopSidebar,
      SidebarNavItem,
      BrandLogo,
      DesktopHeader,
      GlobalSearch,
      DesktopMain,
      WorkspaceGrid,
      ResizablePanel,
      DesktopFooter,
    ];

    for (const comp of exported) {
      expect(comp).toBeDefined();
    }
    expect(WEB_NAV_ITEMS).toHaveLength(7);
  });

  it("preserves all 7 real Web routes in canonical order (ADR-007 Decision C)", () => {
    expect(WEB_NAV_ITEMS.map((item) => item.href)).toEqual([
      "/",
      "/search",
      "/mechanics",
      "/classes",
      "/skills",
      "/items",
      "/passive-tree",
    ]);
  });

  it("uses --ds-* tokens across all layout component source files without legacy hardcoded Vaal Codex colors", () => {
    const expectedFiles = [
      "desktop-app-shell.tsx",
      "desktop-sidebar.tsx",
      "sidebar-nav-item.tsx",
      "brand-logo.tsx",
      "desktop-header.tsx",
      "global-search.tsx",
      "desktop-main.tsx",
      "workspace-grid.tsx",
      "resizable-panel.tsx",
      "desktop-footer.tsx",
    ];

    for (const file of expectedFiles) {
      const fullPath = path.join(LAYOUT_DIR, file);
      expect(fs.existsSync(fullPath)).toBe(true);
      const src = fs.readFileSync(fullPath, "utf8");
      expect(src).toMatch(/--ds-|ds-type-|ds-theme|SearchInput|OrnatePanel|MetalDivider/);
      expect(src).not.toMatch(/#111112|#1e1e24|#d3bc8e/i);
    }
  });

  it("documents every LAYOUT-001 through LAYOUT-010 component in docs/design/DESKTOP-LAYOUT.md", () => {
    const doc = fs.readFileSync(path.join(ROOT, "docs", "design", "DESKTOP-LAYOUT.md"), "utf8");
    for (let i = 1; i <= 10; i += 1) {
      const id = `LAYOUT-${String(i).padStart(3, "0")}`;
      expect(doc).toContain(id);
    }
  });
});
