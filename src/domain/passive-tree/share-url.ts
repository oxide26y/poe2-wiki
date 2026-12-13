import {
  decodeSkillLinksParam,
  encodeSkillLinksParam,
  type SkillLinkGroup,
} from "../skills/linker";

export interface PassiveTreeShareParams {
  dataset?: "official" | "sample";
  asc?: string;
  start?: string;
  targets?: string[];
  budget?: number;
  node?: string;
  links?: SkillLinkGroup[];
}

const MAX_SHARED_TARGETS = 50;
const MAX_SHARED_BUDGET = 200;

function firstParamValue(val: string | string[] | undefined): string | undefined {
  if (typeof val === "string") return val;
  if (Array.isArray(val) && typeof val[0] === "string") return val[0];
  return undefined;
}

/**
 * Encode passive tree planner state into a compact, deterministic query string (`?asc=...&start=...&targets=...`).
 * Pure TypeScript without DOM dependencies.
 */
export function encodeShareQueryParams(params: PassiveTreeShareParams): string {
  const search = new URLSearchParams();

  if (params.dataset === "sample") {
    search.set("dataset", "sample");
  }
  if (params.asc && params.asc.trim()) {
    search.set("asc", params.asc.trim());
  }
  if (params.start && params.start.trim()) {
    search.set("start", params.start.trim());
  }
  if (params.targets && params.targets.length > 0) {
    const cleanTargets = Array.from(
      new Set(params.targets.map((t) => t.trim()).filter(Boolean))
    ).slice(0, MAX_SHARED_TARGETS);
    if (cleanTargets.length > 0) {
      search.set("targets", cleanTargets.join(","));
    }
  }
  if (
    typeof params.budget === "number" &&
    Number.isInteger(params.budget) &&
    params.budget >= 0 &&
    params.budget <= MAX_SHARED_BUDGET
  ) {
    search.set("budget", String(params.budget));
  }
  if (params.node && params.node.trim()) {
    search.set("node", params.node.trim());
  }
  if (params.links && params.links.length > 0) {
    const encodedLinks = encodeSkillLinksParam(params.links);
    if (encodedLinks) {
      search.set("links", encodedLinks);
    }
  }

  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

/** Decode URL search parameters back into validated planner share settings. */
export function decodeShareQueryParams(
  raw: Record<string, string | string[] | undefined>
): PassiveTreeShareParams {
  const datasetRaw = firstParamValue(raw.dataset)?.trim();
  const dataset: "official" | "sample" | undefined =
    datasetRaw === "sample" ? "sample" : datasetRaw === "official" ? "official" : undefined;

  const ascRaw = firstParamValue(raw.asc)?.trim();
  const startRaw = firstParamValue(raw.start)?.trim();
  const nodeRaw = firstParamValue(raw.node)?.trim();

  const targetsRaw = firstParamValue(raw.targets);
  const targets = targetsRaw
    ? Array.from(
        new Set(
          targetsRaw
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        )
      ).slice(0, MAX_SHARED_TARGETS)
    : undefined;

  const budgetStr = firstParamValue(raw.budget)?.trim();
  let budget: number | undefined;
  if (budgetStr && /^\d+$/.test(budgetStr)) {
    const parsed = Number(budgetStr);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed <= MAX_SHARED_BUDGET) {
      budget = parsed;
    }
  }

  const links = decodeSkillLinksParam(firstParamValue(raw.links));

  return {
    ...(dataset ? { dataset } : {}),
    ...(ascRaw ? { asc: ascRaw } : {}),
    ...(startRaw ? { start: startRaw } : {}),
    ...(targets && targets.length > 0 ? { targets } : {}),
    ...(budget !== undefined ? { budget } : {}),
    ...(nodeRaw ? { node: nodeRaw } : {}),
    ...(links && links.length > 0 ? { links } : {}),
  };
}
