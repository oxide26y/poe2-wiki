import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  BuildTagGroup,
  CharacterArtwork,
  DatabaseEntryCard,
  DatabaseEntryGrid,
  FeaturedBuildBanner,
  SeasonBadge,
  SeasonHeroBanner,
  SeasonQuickLinks,
  SectionHeader,
  WebHomepage,
} from "@/design-system";

const ROOT = process.cwd();
const HOME_DIR = path.join(ROOT, "src", "design-system", "home");
const HOME_ART_DIR = path.join(ROOT, "public", "assets", "home");

describe("Web PC Design System V1.0 — Sprint 04 Homepage & Workbench (HOME-001..010)", () => {
  it("exports all 10 Web PC homepage components from @/design-system", () => {
    const exported = [
      SeasonHeroBanner,
      SeasonBadge,
      SeasonQuickLinks,
      DatabaseEntryGrid,
      DatabaseEntryCard,
      FeaturedBuildBanner,
      CharacterArtwork,
      BuildTagGroup,
      SectionHeader,
      WebHomepage,
    ];

    for (const comp of exported) {
      expect(comp).toBeDefined();
    }
  });

  it("provides separated SVG artwork assets in public/assets/home/ with zero baked-in text elements", () => {
    const expectedSvgs = [
      "season-portal-art.svg",
      "entry-skills-art.svg",
      "entry-items-art.svg",
      "entry-wiki-art.svg",
      "featured-sorceress-art.svg",
    ];

    for (const svgFile of expectedSvgs) {
      const fullPath = path.join(HOME_ART_DIR, svgFile);
      expect(fs.existsSync(fullPath)).toBe(true);
      const raw = fs.readFileSync(fullPath, "utf8");
      expect(raw).toContain("<svg");
      expect(raw).not.toMatch(/<text\b/i);
    }
  });

  it("uses --ds-* tokens across all 10 home component files without legacy hardcoded Vaal Codex colors", () => {
    const expectedFiles = [
      "season-hero-banner.tsx",
      "season-badge.tsx",
      "season-quick-links.tsx",
      "database-entry-grid.tsx",
      "database-entry-card.tsx",
      "featured-build-banner.tsx",
      "character-artwork.tsx",
      "build-tag-group.tsx",
      "section-header.tsx",
      "web-homepage.tsx",
    ];

    for (const file of expectedFiles) {
      const fullPath = path.join(HOME_DIR, file);
      expect(fs.existsSync(fullPath)).toBe(true);
      const src = fs.readFileSync(fullPath, "utf8");
      expect(src).toMatch(
        /--ds-|ds-type-|OrnateFrame|GameBadge|Tag|MetalDivider|MagicGlow|DatabaseEntryCard/
      );
      expect(src).not.toMatch(/#111112|#1e1e24|#d3bc8e/i);
    }
  });

  it("documents every HOME-001 through HOME-010 component in docs/design/HOME-COMPONENTS.md", () => {
    const doc = fs.readFileSync(path.join(ROOT, "docs", "design", "HOME-COMPONENTS.md"), "utf8");
    for (let i = 1; i <= 10; i += 1) {
      const id = `HOME-${String(i).padStart(3, "0")}`;
      expect(doc).toContain(id);
    }
  });
});
