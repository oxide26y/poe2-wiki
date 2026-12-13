import { expandBilingualQuery } from "../search/synonyms";
import type { AdjacencyEdge, PassiveGraphIndex } from "./graph";
import { solveSteinerApproxMst, type PathfindingEdge } from "./pathfinding";
import type { PassiveNode, PassiveTreeGraph } from "./schema";

export interface AttributeCatalogItem {
  key: string;
  label: string;
  unit?: string;
}

export interface PlanRouteOptions {
  startNodeId: string;
  targetNodeIds: string[];
  pointBudget?: number | null;
  benefitWeights?: Record<string, number>;
  benefitStrength?: number;
}

export interface AttributeSummaryItem {
  key: string;
  label: string;
  totalValue: number;
  unit?: string;
  weight: number;
  weightedScore: number;
}

export interface RoutePlanResult {
  reachable: boolean;
  unreachableTargets: string[];
  startNodeId: string;
  targetNodeIds: string[];
  selectedNodeIds: string[];
  selectedEdges: PathfindingEdge[];
  allocatedPoints: number;
  totalBaseEdgeWeight: number;
  totalEffectiveWeight: number;
  attributeSummary: AttributeSummaryItem[];
  totalBenefitScore: number;
  pointBudget: number | null;
  overBudget: boolean;
  overBudgetBy: number;
  elapsedMs: number;
}

/** Collect a deduplicated sorted catalog of node attribute keys across the graph. */
export function collectAttributeCatalog(graph: PassiveTreeGraph): AttributeCatalogItem[] {
  const byKey = new Map<string, AttributeCatalogItem>();
  for (const node of graph.nodes) {
    for (const attr of node.attributes) {
      if (!byKey.has(attr.key)) {
        byKey.set(attr.key, {
          key: attr.key,
          label: attr.label,
          unit: attr.unit,
        });
      }
    }
  }
  return Array.from(byKey.values()).sort((a, b) => a.key.localeCompare(b.key));
}

function buildTermMatcher(termLower: string): (text: string) => boolean {
  if (/^[a-z]{1,2}$/.test(termLower)) {
    const escaped = termLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const wordRe = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i");
    return (text: string) => wordRe.test(text);
  }
  return (text: string) => text.toLowerCase().includes(termLower);
}

function scoreNodeAgainstTerm(
  node: PassiveNode,
  termLower: string,
  nameExactOrPartialRank: number,
  metaRank: number,
  exactBonusRank?: number
): number | null {
  const idLower = node.id.toLowerCase();
  const nameLower = node.name.toLowerCase();

  if (exactBonusRank !== undefined && (idLower === termLower || nameLower === termLower)) {
    return exactBonusRank;
  }

  const matchesText = buildTermMatcher(termLower);

  if (matchesText(nameLower) || matchesText(idLower)) {
    return nameExactOrPartialRank;
  }

  const matchesMeta =
    (node.description ? matchesText(node.description) : false) ||
    node.tags.some((tag) => matchesText(tag)) ||
    node.attributes.some((attr) => matchesText(attr.key) || matchesText(attr.label));

  return matchesMeta ? metaRank : null;
}

/**
 * Search passive nodes by id, name, description, tags, attribute key/label, and bilingual synonyms (T03+).
 * Direct exact ID/name matches rank first (0), followed by partial direct matches (1), bilingual synonym name matches (1.5),
 * direct metadata matches (2), and synonym metadata matches (2.5).
 */
export function searchPassiveNodes(
  graph: PassiveTreeGraph,
  query: string,
  limit = 25
): PassiveNode[] {
  const normalized = query.trim().toLowerCase();
  if (normalized.length === 0 || limit <= 0) {
    return [];
  }

  const expanded = expandBilingualQuery(normalized);
  const synonymTerms = expanded.expandedTerms
    .map((term) => term.toLowerCase())
    .filter((term) => term && term !== normalized);

  const bestByNodeId = new Map<string, { node: PassiveNode; rank: number }>();

  const recordMatch = (node: PassiveNode, rank: number) => {
    const existing = bestByNodeId.get(node.id);
    if (!existing || rank < existing.rank) {
      bestByNodeId.set(node.id, { node, rank });
    }
  };

  for (const node of graph.nodes) {
    const directRank = scoreNodeAgainstTerm(node, normalized, 1, 2, 0);
    if (directRank !== null) {
      recordMatch(node, directRank);
    }

    for (const syn of synonymTerms) {
      const synRank = scoreNodeAgainstTerm(node, syn, 1.5, 2.5);
      if (synRank !== null) {
        recordMatch(node, synRank);
      }
    }
  }

  const scored = Array.from(bestByNodeId.values()).sort((a, b) => {
    if (a.rank !== b.rank) return a.rank - b.rank;
    return a.node.name.localeCompare(b.node.name);
  });

  return scored.slice(0, limit).map((item) => item.node);
}

export type CanvasHighlightMode = "none" | "keystone" | "notable" | "jewel_socket" | "search";

/** Compute highlighted node IDs for whole-tree cluster exploration on Canvas 2D. */
export function computeHighlightedNodeIds(
  graph: PassiveTreeGraph,
  mode: CanvasHighlightMode,
  searchQuery: string
): Set<string> {
  if (mode === "none") {
    return new Set();
  }
  if (mode === "search") {
    return new Set(searchPassiveNodes(graph, searchQuery, 200).map((node) => node.id));
  }
  const matched = new Set<string>();
  for (const node of graph.nodes) {
    if (node.kind === mode) {
      matched.add(node.id);
    }
  }
  return matched;
}

function computeNodeBenefit(node: PassiveNode, weights: Record<string, number>): number {
  let benefit = 0;
  for (const attr of node.attributes) {
    const w = weights[attr.key] ?? 0;
    if (w > 0) {
      benefit += Math.max(0, attr.value * w);
    }
  }
  return benefit;
}

function buildEffectiveIndex(
  baseIndex: PassiveGraphIndex,
  weights: Record<string, number>,
  strength: number
): PassiveGraphIndex {
  const benefitById = new Map<string, number>();
  let maxBenefit = 0;

  for (const [id, node] of baseIndex.nodesById.entries()) {
    const b = computeNodeBenefit(node, weights);
    benefitById.set(id, b);
    if (b > maxBenefit) {
      maxBenefit = b;
    }
  }

  if (maxBenefit <= 0 || strength <= 0) {
    return baseIndex;
  }

  const effectiveAdj = new Map<string, AdjacencyEdge[]>();
  for (const [u, edges] of baseIndex.adjacency.entries()) {
    const bU = benefitById.get(u) ?? 0;
    effectiveAdj.set(
      u,
      edges.map((edge) => {
        const bV = benefitById.get(edge.to) ?? 0;
        const normalizedBenefit = (bU + bV) / (2 * maxBenefit);
        const factor = Math.max(0, 1 - strength * normalizedBenefit);
        return {
          to: edge.to,
          weight: Math.max(0, edge.weight * factor),
        };
      })
    );
  }

  return {
    graph: baseIndex.graph,
    nodesById: baseIndex.nodesById,
    adjacency: effectiveAdj,
  };
}

function lookupBaseEdgeWeight(index: PassiveGraphIndex, from: string, to: string): number {
  const edges = index.adjacency.get(from);
  if (!edges) return 0;
  let minWeight: number | null = null;
  for (const edge of edges) {
    if (edge.to === to && (minWeight === null || edge.weight < minWeight)) {
      minWeight = edge.weight;
    }
  }
  return minWeight ?? 0;
}

/**
 * Multi-target route planner with point budget & attribute benefit weighting (A02 + A03).
 * Validates non-negative budgets and weights, runs Steiner MST approximation on effective
 * non-negative weights, deduplicates shared nodes, and aggregates attribute yields.
 */
export function planPassiveRoute(
  index: PassiveGraphIndex,
  options: PlanRouteOptions
): RoutePlanResult {
  const normalizedBudget = options.pointBudget ?? null;

  if (
    normalizedBudget !== null &&
    (!Number.isFinite(normalizedBudget) ||
      !Number.isInteger(normalizedBudget) ||
      normalizedBudget < 0)
  ) {
    throw new Error("pointBudget must be a non-negative integer.");
  }

  const rawWeights = options.benefitWeights ?? {};
  const cleanWeights: Record<string, number> = {};
  for (const [key, value] of Object.entries(rawWeights)) {
    if (!Number.isFinite(value) || value < 0) {
      throw new Error(`Benefit weight for "${key}" must be a non-negative finite number.`);
    }
    if (value > 0) {
      cleanWeights[key] = value;
    }
  }

  const rawStrength = options.benefitStrength ?? 0.45;
  const clampedStrength = Number.isFinite(rawStrength)
    ? Math.min(0.85, Math.max(0, rawStrength))
    : 0.45;

  const effectiveIndex = buildEffectiveIndex(index, cleanWeights, clampedStrength);
  const steiner = solveSteinerApproxMst(effectiveIndex, options.startNodeId, options.targetNodeIds);

  if (!steiner.reachable) {
    return {
      reachable: false,
      unreachableTargets: steiner.unreachableTargets,
      startNodeId: steiner.startNodeId,
      targetNodeIds: steiner.targetNodeIds,
      selectedNodeIds: [],
      selectedEdges: [],
      allocatedPoints: 0,
      totalBaseEdgeWeight: 0,
      totalEffectiveWeight: 0,
      attributeSummary: [],
      totalBenefitScore: 0,
      pointBudget: normalizedBudget,
      overBudget: false,
      overBudgetBy: 0,
      elapsedMs: steiner.elapsedMs,
    };
  }

  let totalBaseEdgeWeight = 0;
  const selectedEdges: PathfindingEdge[] = steiner.selectedEdges.map((edge) => {
    const baseWeight = lookupBaseEdgeWeight(index, edge.from, edge.to);
    totalBaseEdgeWeight += baseWeight;
    return {
      from: edge.from,
      to: edge.to,
      weight: baseWeight,
    };
  });

  const attrTotals = new Map<
    string,
    { key: string; label: string; totalValue: number; unit?: string }
  >();
  for (const nodeId of steiner.selectedNodeIds) {
    const node = index.nodesById.get(nodeId);
    if (!node) continue;
    for (const attr of node.attributes) {
      const existing = attrTotals.get(attr.key);
      if (existing) {
        existing.totalValue += attr.value;
      } else {
        attrTotals.set(attr.key, {
          key: attr.key,
          label: attr.label,
          totalValue: attr.value,
          unit: attr.unit,
        });
      }
    }
  }

  let totalBenefitScore = 0;
  const attributeSummary: AttributeSummaryItem[] = Array.from(attrTotals.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((item) => {
      const weight = cleanWeights[item.key] ?? 0;
      const weightedScore = item.totalValue * weight;
      totalBenefitScore += weightedScore;
      return {
        ...item,
        weight,
        weightedScore,
      };
    });

  const allocatedPoints = steiner.totalNodeCost;
  const overBudget = normalizedBudget !== null && allocatedPoints > normalizedBudget;
  const overBudgetBy =
    normalizedBudget !== null ? Math.max(0, allocatedPoints - normalizedBudget) : 0;

  return {
    reachable: true,
    unreachableTargets: [],
    startNodeId: steiner.startNodeId,
    targetNodeIds: steiner.targetNodeIds,
    selectedNodeIds: steiner.selectedNodeIds,
    selectedEdges,
    allocatedPoints,
    totalBaseEdgeWeight,
    totalEffectiveWeight: steiner.totalEdgeWeight,
    attributeSummary,
    totalBenefitScore,
    pointBudget: normalizedBudget,
    overBudget,
    overBudgetBy,
    elapsedMs: steiner.elapsedMs,
  };
}
