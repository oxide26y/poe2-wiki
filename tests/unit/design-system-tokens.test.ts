import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  DESKTOP_BREAKPOINTS,
  DESKTOP_COLOR_TOKENS,
  DESKTOP_RADIUS_TOKENS,
  DESKTOP_SPACING_TOKENS,
  DESKTOP_TYPOGRAPHY_SCALE,
} from "@/design-system";

const ROOT = process.cwd();
const TOKENS_DIR = path.join(ROOT, "src", "design-system", "tokens");
const DECOR_ASSETS_DIR = path.join(ROOT, "public", "assets", "decorations");

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number): number => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexToRgb(hexA));
  const lumB = relativeLuminance(hexToRgb(hexB));
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("Desktop Design System V1.0 — Sprint 01 Tokens & Decorative Assets", () => {
  it("contains all 10 required CSS token files and exports 26 color tokens", () => {
    const expectedFiles = [
      "colors.css",
      "typography.css",
      "spacing.css",
      "radius.css",
      "borders.css",
      "shadows.css",
      "motion.css",
      "breakpoints.css",
      "game-colors.css",
      "dark-fantasy.css",
    ];

    for (const file of expectedFiles) {
      expect(fs.existsSync(path.join(TOKENS_DIR, file))).toBe(true);
    }

    expect(DESKTOP_COLOR_TOKENS).toHaveLength(26);
    expect(DESKTOP_TYPOGRAPHY_SCALE).toHaveLength(9);
    expect(DESKTOP_SPACING_TOKENS).toEqual([4, 8, 12, 16, 20, 24, 32, 48]);
    expect(DESKTOP_RADIUS_TOKENS.map((r) => r.px)).toEqual([2, 3, 4, 6]);
    expect(DESKTOP_BREAKPOINTS).toHaveLength(7);
  });

  it("matches every color token hex value inside colors.css", () => {
    const css = fs.readFileSync(path.join(TOKENS_DIR, "colors.css"), "utf8").toLowerCase();
    for (const token of DESKTOP_COLOR_TOKENS) {
      const pattern = new RegExp(`${token.cssVar}:\\s*${token.hex.toLowerCase()}\\s*;`);
      expect(css).toMatch(pattern);
    }
  });

  it("enforces WCAG AA (>= 4.5:1) contrast for primary, secondary, and gold text on dark surfaces", () => {
    const surfaces = ["#080B10", "#10151C", "#151B23"];
    const foregrounds = ["#E8E1D5", "#B4B0A8", "#D4B780"];

    for (const bg of surfaces) {
      for (const fg of foregrounds) {
        expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("ships standalone decorative SVGs without baked-in <text> elements", () => {
    const expectedSvgs = [
      "astral-emblem.svg",
      "corner-ornament.svg",
      "metal-divider.svg",
      "surface-stone-noise.svg",
      "gothic-arch-backdrop.svg",
    ];

    for (const svgFile of expectedSvgs) {
      const fullPath = path.join(DECOR_ASSETS_DIR, svgFile);
      expect(fs.existsSync(fullPath)).toBe(true);
      const raw = fs.readFileSync(fullPath, "utf8");
      expect(raw).not.toMatch(/<text[\s>]/i);
    }
  });
});
