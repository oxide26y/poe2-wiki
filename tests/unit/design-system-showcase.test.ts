import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SHOWCASE_NAV_ITEMS, ShowcaseShell } from "@/design-system/showcase/showcase-shell";

const ROOT = process.cwd();
const APP_DS_DIR = path.join(ROOT, "src", "app", "design-system");
const LEGACY_HEX_RE = /#111112|#1e1e24|#d3bc8e/i;

const SHOWCASE_ROUTES = [
  { id: "SHOW-001", testId: "show-001", route: "/design-system", relDir: "" },
  { id: "SHOW-002", testId: "show-002", route: "/design-system/tokens", relDir: "tokens" },
  {
    id: "SHOW-003",
    testId: "show-003",
    route: "/design-system/decorations",
    relDir: "decorations",
  },
  { id: "SHOW-004", testId: "show-004", route: "/design-system/buttons", relDir: "buttons" },
  { id: "SHOW-005", testId: "show-005", route: "/design-system/forms", relDir: "forms" },
  {
    id: "SHOW-006",
    testId: "show-006",
    route: "/design-system/navigation",
    relDir: "navigation",
  },
  { id: "SHOW-007", testId: "show-007", route: "/design-system/panels", relDir: "panels" },
  { id: "SHOW-008", testId: "show-008", route: "/design-system/home", relDir: "home" },
  {
    id: "SHOW-009",
    testId: "show-009",
    route: "/design-system/passive-tree",
    relDir: "passive-tree",
  },
  {
    id: "SHOW-010",
    testId: "show-010",
    route: "/design-system/workspace",
    relDir: "workspace",
  },
  {
    id: "SHOW-011",
    testId: "show-011",
    route: "/design-system/favorites",
    relDir: "favorites",
  },
  { id: "SHOW-013", testId: "show-013", route: "/design-system/ui-kit", relDir: "ui-kit" },
] as const;

function readRouteSources(relDir: string): string {
  const dirPath = relDir ? path.join(APP_DS_DIR, relDir) : APP_DS_DIR;
  const pagePath = path.join(dirPath, "page.tsx");
  if (!relDir) {
    return fs.readFileSync(pagePath, "utf8");
  }
  const tsxFiles = fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".tsx"))
    .map((entry) => fs.readFileSync(path.join(dirPath, entry.name), "utf8"));
  return tsxFiles.join("\n");
}

describe("Web PC Design System V1.0 — Sprint 06 Showcase Suite (SHOW-001..011, SHOW-013)", () => {
  it("exports ShowcaseShell and lists all 12 showcase routes in SHOWCASE_NAV_ITEMS", () => {
    expect(ShowcaseShell).toBeDefined();
    expect(SHOWCASE_NAV_ITEMS).toHaveLength(12);
    const navHrefs = SHOWCASE_NAV_ITEMS.map((item) => item.href);
    for (const item of SHOWCASE_ROUTES) {
      expect(navHrefs).toContain(item.route);
    }

    const shellSrc = fs.readFileSync(
      path.join(ROOT, "src", "design-system", "showcase", "showcase-shell.tsx"),
      "utf8"
    );
    expect(shellSrc).not.toMatch(LEGACY_HEX_RE);
  });

  it("provides all 12 showcase page.tsx files importing from @/design-system with zero legacy Vaal Codex hex colors", () => {
    for (const item of SHOWCASE_ROUTES) {
      const pagePath = item.relDir
        ? path.join(APP_DS_DIR, item.relDir, "page.tsx")
        : path.join(APP_DS_DIR, "page.tsx");
      expect(fs.existsSync(pagePath), `Missing ${pagePath}`).toBe(true);

      const combinedSource = readRouteSources(item.relDir);
      expect(combinedSource, `${item.id} must import from @/design-system`).toContain(
        "@/design-system"
      );
      expect(combinedSource, `${item.id} must expose ${item.testId}`).toContain(item.testId);
      expect(combinedSource, `${item.id} must not use legacy hex colors`).not.toMatch(
        LEGACY_HEX_RE
      );
    }
  });

  it("bypasses legacy AppShell for all 12 showcase routes and sprint-03..05 while preserving sprint-01..02 and production routes", () => {
    const appShellSrc = fs.readFileSync(
      path.join(ROOT, "src", "components", "layout", "app-shell.tsx"),
      "utf8"
    );
    expect(appShellSrc).toContain("STANDALONE_DESIGN_SYSTEM_RE");
    for (const seg of [
      "tokens",
      "decorations",
      "buttons",
      "forms",
      "navigation",
      "panels",
      "home",
      "passive-tree",
      "workspace",
      "favorites",
      "ui-kit",
      "sprint-03",
      "sprint-04",
      "sprint-05",
    ]) {
      expect(appShellSrc).toContain(seg);
    }
    expect(appShellSrc).not.toContain("sprint-01");
    expect(appShellSrc).not.toContain("sprint-02");
  });
});
