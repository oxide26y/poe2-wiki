import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  Checkbox,
  Dialog,
  Drawer,
  DropdownMenu,
  EmptyState,
  ErrorState,
  GameBadge,
  GameTabs,
  IconButton,
  Input,
  OrnateButton,
  OrnatePanel,
  RadioGroup,
  ScrollArea,
  SearchInput,
  Select,
  Skeleton,
  Tag,
  Toast,
  ToastViewport,
  Tooltip,
} from "@/design-system";

const ROOT = process.cwd();
const COMPONENTS_DIR = path.join(ROOT, "src", "design-system", "components");

describe("Desktop Design System V1.0 — Sprint 02 Basic Components (UI-001..020)", () => {
  it("exports all 20 UI components from @/design-system", () => {
    const exported = [
      OrnateButton,
      IconButton,
      Input,
      SearchInput,
      Select,
      Checkbox,
      RadioGroup,
      GameTabs,
      GameBadge,
      Tag,
      OrnatePanel,
      Tooltip,
      Dialog,
      Drawer,
      DropdownMenu,
      Skeleton,
      Toast,
      ToastViewport,
      ScrollArea,
      EmptyState,
      ErrorState,
    ];

    for (const comp of exported) {
      expect(comp).toBeDefined();
    }
  });

  it("uses --ds-* tokens across all 20 component source files without legacy hardcoded Vaal Codex colors", () => {
    const expectedFiles = [
      "ornate-button.tsx",
      "icon-button.tsx",
      "input.tsx",
      "search-input.tsx",
      "select.tsx",
      "checkbox.tsx",
      "radio.tsx",
      "game-tabs.tsx",
      "game-badge.tsx",
      "tag.tsx",
      "ornate-panel.tsx",
      "tooltip.tsx",
      "dialog.tsx",
      "drawer.tsx",
      "dropdown-menu.tsx",
      "skeleton.tsx",
      "toast.tsx",
      "scroll-area.tsx",
      "empty-state.tsx",
      "error-state.tsx",
    ];

    for (const file of expectedFiles) {
      const fullPath = path.join(COMPONENTS_DIR, file);
      expect(fs.existsSync(fullPath)).toBe(true);
      const src = fs.readFileSync(fullPath, "utf8");
      expect(src).toMatch(/--ds-|ds-scrollbar/);
      expect(src).not.toMatch(/#111112|#1e1e24|#d3bc8e/i);
    }
  });

  it("documents every UI-001 through UI-020 component in docs/design/UI-COMPONENTS.md", () => {
    const doc = fs.readFileSync(path.join(ROOT, "docs", "design", "UI-COMPONENTS.md"), "utf8");
    for (let i = 1; i <= 20; i += 1) {
      const id = `UI-${String(i).padStart(3, "0")}`;
      expect(doc).toContain(id);
    }
  });
});
