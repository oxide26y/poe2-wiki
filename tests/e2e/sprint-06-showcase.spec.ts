import { expect, test } from "@playwright/test";

const SHOWCASE_ROUTES = [
  { id: "SHOW-001", path: "/design-system", testId: "show-001" },
  { id: "SHOW-002", path: "/design-system/tokens", testId: "show-002" },
  { id: "SHOW-003", path: "/design-system/decorations", testId: "show-003" },
  { id: "SHOW-004", path: "/design-system/buttons", testId: "show-004" },
  { id: "SHOW-005", path: "/design-system/forms", testId: "show-005" },
  { id: "SHOW-006", path: "/design-system/navigation", testId: "show-006" },
  { id: "SHOW-007", path: "/design-system/panels", testId: "show-007" },
  { id: "SHOW-008", path: "/design-system/home", testId: "show-008" },
  { id: "SHOW-009", path: "/design-system/passive-tree", testId: "show-009" },
  { id: "SHOW-010", path: "/design-system/workspace", testId: "show-010" },
  { id: "SHOW-011", path: "/design-system/favorites", testId: "show-011" },
  { id: "SHOW-013", path: "/design-system/ui-kit", testId: "show-013" },
] as const;

test.describe("Web PC V1.0 Sprint 06 — Design System Showcase Suite (SHOW-001..011, SHOW-013)", () => {
  for (const route of SHOWCASE_ROUTES) {
    test(`${route.id} (${route.path}) returns 200, renders ${route.testId}, and has zero console errors or horizontal overflow`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      page.on("pageerror", (err) => {
        pageErrors.push(err.message);
      });

      const response = await page.goto(route.path, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(200);
      expect(pageErrors).toEqual([]);
      expect(consoleErrors.filter((e) => !e.includes("/_next/hmr"))).toEqual([]);

      await expect(page.getByTestId(route.testId)).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);
    });
  }
});
