import { z } from "zod";
import { GEM_TAG_ZH_LABELS, GEM_TYPE_ZH_LABELS } from "./pob-gems-parser";
import type { SkillGemEntry } from "./schema";

export const MAX_SKILL_LINK_GROUPS = 6 as const;
export const MAX_SUPPORTS_PER_LINK = 5 as const;

export const SkillLinkGroupSchema = z.object({
  id: z.string().trim().min(1),
  activeGemId: z.string().trim().min(1),
  supportGemIds: z.array(z.string().trim().min(1)).max(MAX_SUPPORTS_PER_LINK),
});

export type SkillLinkGroup = z.infer<typeof SkillLinkGroupSchema>;

export type SupportCompatibilityTier = "matched" | "universal" | "other";

export interface SupportCompatibilityResult {
  tier: SupportCompatibilityTier;
  matchedTags: string[];
}

export interface RankedSupportGem {
  gem: SkillGemEntry;
  tier: SupportCompatibilityTier;
  matchedTags: string[];
}

export interface EvaluatedSkillLinkGroup {
  id: string;
  activeGem: SkillGemEntry;
  supports: RankedSupportGem[];
  costMultiplierPct: number;
  costDeltaPct: number;
  estimatedManaRange: { min: number; max: number; label: string } | null;
  spiritReservation: number;
  notDirectlySupportable: boolean;
}

export interface DuplicateSupportWarning {
  key: string;
  label: string;
  groupIndexes: number[];
}

export interface BuildSkillLinksSummary {
  groups: EvaluatedSkillLinkGroup[];
  totalSpiritReservation: number;
  duplicateSupportWarnings: DuplicateSupportWarning[];
}

const VALID_GEM_ID_TOKEN_RE = /^[a-z0-9-]+$/i;
const GENERIC_SUPPORT_TAGS = new Set(["support", "lineage", "conditional"]);

/**
 * Encode skill link groups into a compact query parameter string (`active.sup1.sup2~active2.sup3`).
 * Returns undefined when no valid groups exist.
 */
export function encodeSkillLinksParam(groups: readonly SkillLinkGroup[]): string | undefined {
  const encodedGroups: string[] = [];

  for (const group of groups) {
    if (encodedGroups.length >= MAX_SKILL_LINK_GROUPS) break;
    const activeId = group.activeGemId.trim();
    if (!activeId || !VALID_GEM_ID_TOKEN_RE.test(activeId)) continue;

    const dedupSupports: string[] = [];
    const seen = new Set<string>([activeId.toLowerCase()]);
    for (const rawSupport of group.supportGemIds) {
      if (dedupSupports.length >= MAX_SUPPORTS_PER_LINK) break;
      const supId = rawSupport.trim();
      const normalized = supId.toLowerCase();
      if (!supId || !VALID_GEM_ID_TOKEN_RE.test(supId) || seen.has(normalized)) continue;
      seen.add(normalized);
      dedupSupports.push(supId);
    }

    encodedGroups.push([activeId, ...dedupSupports].join("."));
  }

  return encodedGroups.length > 0 ? encodedGroups.join("~") : undefined;
}

/**
 * Decode a compact `?links=` query parameter string back into bounded SkillLinkGroup entries.
 */
export function decodeSkillLinksParam(raw: string | undefined): SkillLinkGroup[] | undefined {
  if (!raw || !raw.trim()) {
    return undefined;
  }

  const decoded: SkillLinkGroup[] = [];
  const rawGroups = raw.trim().split("~").slice(0, MAX_SKILL_LINK_GROUPS);

  for (const rawGroup of rawGroups) {
    const tokens = rawGroup
      .split(".")
      .map((t) => t.trim())
      .filter((t) => t.length > 0 && VALID_GEM_ID_TOKEN_RE.test(t));

    if (tokens.length === 0) continue;

    const activeGemId = tokens[0]!;
    const supportGemIds: string[] = [];
    const seen = new Set<string>([activeGemId.toLowerCase()]);

    for (const supId of tokens.slice(1)) {
      if (supportGemIds.length >= MAX_SUPPORTS_PER_LINK) break;
      const normalized = supId.toLowerCase();
      if (seen.has(normalized)) continue;
      seen.add(normalized);
      supportGemIds.push(supId);
    }

    decoded.push({
      id: `link-${decoded.length + 1}`,
      activeGemId,
      supportGemIds,
    });
  }

  return decoded.length > 0 ? decoded : undefined;
}

/**
 * Classify how well a support gem's tags align with an active skill gem's `gemType` and `tags`.
 */
export function classifySupportCompatibility(
  activeGem: SkillGemEntry,
  supportGem: SkillGemEntry
): SupportCompatibilityResult {
  const activeTags = new Set(
    [activeGem.gemType, ...activeGem.tags]
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0 && t !== "support")
  );

  const specificSupportTags = supportGem.tags.filter(
    (t) => !GENERIC_SUPPORT_TAGS.has(t.trim().toLowerCase())
  );

  if (specificSupportTags.length === 0) {
    return { tier: "universal", matchedTags: [] };
  }

  const matchedTags = specificSupportTags.filter((tag) => activeTags.has(tag.trim().toLowerCase()));

  if (matchedTags.length > 0) {
    return { tier: "matched", matchedTags };
  }

  return { tier: "other", matchedTags: [] };
}

const TIER_ORDER: Record<SupportCompatibilityTier, number> = {
  matched: 0,
  universal: 1,
  other: 2,
};

export interface RankSupportsOptions {
  query?: string;
  compatibleOnly?: boolean;
  excludeIds?: ReadonlySet<string>;
  limit?: number;
}

/**
 * Filter, classify, and rank support gems for a chosen active skill gem.
 */
export function rankSupportsForActiveSkill(
  activeGem: SkillGemEntry,
  allGems: readonly SkillGemEntry[],
  options: RankSupportsOptions = {}
): RankedSupportGem[] {
  const { query = "", compatibleOnly = true, excludeIds, limit } = options;
  const q = query.trim().toLowerCase();

  const ranked: RankedSupportGem[] = [];

  for (const gem of allGems) {
    if (gem.category !== "support") continue;
    if (excludeIds?.has(gem.id)) continue;

    const compat = classifySupportCompatibility(activeGem, gem);
    if (compatibleOnly && compat.tier === "other") continue;

    if (q) {
      const haystack = [
        gem.name,
        gem.zhName ?? "",
        gem.id,
        gem.gemFamily ?? "",
        gem.tagString,
        gem.description ?? "",
        ...gem.tags.map((t) => GEM_TAG_ZH_LABELS[t] ?? ""),
        GEM_TYPE_ZH_LABELS[gem.gemType] ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) continue;
    }

    ranked.push({
      gem,
      tier: compat.tier,
      matchedTags: compat.matchedTags,
    });
  }

  ranked.sort((a, b) => {
    const tierDiff = TIER_ORDER[a.tier] - TIER_ORDER[b.tier];
    if (tierDiff !== 0) return tierDiff;
    const matchDiff = b.matchedTags.length - a.matchedTags.length;
    if (matchDiff !== 0) return matchDiff;
    return a.gem.name < b.gem.name ? -1 : a.gem.name > b.gem.name ? 1 : 0;
  });

  return limit !== undefined && limit >= 0 ? ranked.slice(0, limit) : ranked;
}

/**
 * Parse a PoB mana cost string (`"8 - 81"` or `"12"`) into numeric bounds.
 */
export function parseManaCostRange(range: string | undefined): { min: number; max: number } | null {
  if (!range || !range.trim()) return null;
  const singleMatch = /^(\d+)$/.exec(range.trim());
  if (singleMatch?.[1]) {
    const value = Number.parseInt(singleMatch[1], 10);
    return Number.isFinite(value) ? { min: value, max: value } : null;
  }

  const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(range.trim());
  if (rangeMatch?.[1] && rangeMatch[2]) {
    const min = Number.parseInt(rangeMatch[1], 10);
    const max = Number.parseInt(rangeMatch[2], 10);
    if (Number.isFinite(min) && Number.isFinite(max)) {
      return min <= max ? { min, max } : { min: max, max: min };
    }
  }

  return null;
}

/**
 * Evaluate a single skill link group (support compatibility, multiplicative cost multiplier,
 * multiplier-estimated mana range, and combined Spirit reservation).
 */
export function evaluateSkillLinkGroup(
  group: SkillLinkGroup,
  gemById: ReadonlyMap<string, SkillGemEntry>
): EvaluatedSkillLinkGroup | null {
  const activeGem = gemById.get(group.activeGemId);
  if (!activeGem || activeGem.category !== "active") {
    return null;
  }

  const supports: RankedSupportGem[] = [];
  const seenSupportIds = new Set<string>();

  for (const supId of group.supportGemIds) {
    if (supports.length >= MAX_SUPPORTS_PER_LINK) break;
    if (seenSupportIds.has(supId)) continue;
    const supportGem = gemById.get(supId);
    if (!supportGem || supportGem.category !== "support") continue;
    seenSupportIds.add(supId);
    const compat = classifySupportCompatibility(activeGem, supportGem);
    supports.push({
      gem: supportGem,
      tier: compat.tier,
      matchedTags: compat.matchedTags,
    });
  }

  const totalManaMultiplier = supports.reduce(
    (acc, entry) => acc * (1 + (entry.gem.manaMultiplier ?? 0) / 100),
    1
  );
  const costMultiplierPct = Math.round(totalManaMultiplier * 100);
  const costDeltaPct = costMultiplierPct - 100;

  const parsedMana = parseManaCostRange(activeGem.costManaRange);
  let estimatedManaRange: { min: number; max: number; label: string } | null = null;
  if (parsedMana) {
    const min = Math.round(parsedMana.min * totalManaMultiplier);
    const max = Math.round(parsedMana.max * totalManaMultiplier);
    estimatedManaRange = {
      min,
      max,
      label: min === max ? String(min) : `${min} - ${max}`,
    };
  }

  const spiritReservation =
    (activeGem.spiritReservation ?? 0) +
    supports.reduce((sum, entry) => sum + (entry.gem.spiritReservation ?? 0), 0);

  const notDirectlySupportable = /not directly supportable/i.test(activeGem.description ?? "");

  return {
    id: group.id,
    activeGem,
    supports,
    costMultiplierPct,
    costDeltaPct,
    estimatedManaRange,
    spiritReservation,
    notDirectlySupportable,
  };
}

/**
 * Evaluate all skill link groups in a build, aggregating total Spirit reservation and
 * detecting duplicate support gems or shared `gemFamily` allocations across groups.
 */
export function evaluateBuildSkillLinks(
  groups: readonly SkillLinkGroup[],
  gemById: ReadonlyMap<string, SkillGemEntry>
): BuildSkillLinksSummary {
  const evaluatedGroups: EvaluatedSkillLinkGroup[] = [];
  for (const group of groups.slice(0, MAX_SKILL_LINK_GROUPS)) {
    const evaluated = evaluateSkillLinkGroup(group, gemById);
    if (evaluated) {
      evaluatedGroups.push(evaluated);
    }
  }

  const totalSpiritReservation = evaluatedGroups.reduce(
    (sum, group) => sum + group.spiritReservation,
    0
  );

  const usageMap = new Map<string, { label: string; groupIndexes: Set<number> }>();
  evaluatedGroups.forEach((group, groupIdx) => {
    for (const sup of group.supports) {
      const family = sup.gem.gemFamily?.trim();
      const key = family ? `family:${family.toLowerCase()}` : `id:${sup.gem.id}`;
      const label = family
        ? `${family}${sup.gem.zhName ? `（${sup.gem.zhName}）` : ""}`
        : sup.gem.zhName
          ? `${sup.gem.zhName} (${sup.gem.name})`
          : sup.gem.name;

      const existing = usageMap.get(key);
      if (existing) {
        existing.groupIndexes.add(groupIdx);
      } else {
        usageMap.set(key, { label, groupIndexes: new Set([groupIdx]) });
      }
    }
  });

  const duplicateSupportWarnings: DuplicateSupportWarning[] = [];
  for (const [key, entry] of usageMap.entries()) {
    if (entry.groupIndexes.size > 1) {
      duplicateSupportWarnings.push({
        key,
        label: entry.label,
        groupIndexes: Array.from(entry.groupIndexes).sort((a, b) => a - b),
      });
    }
  }

  return {
    groups: evaluatedGroups,
    totalSpiritReservation,
    duplicateSupportWarnings,
  };
}
