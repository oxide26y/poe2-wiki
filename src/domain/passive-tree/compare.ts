import type { RoutePlanResult } from "./planner";

export type RouteFeasibility = "feasible" | "over-budget" | "unreachable";

export interface RouteAttributeDelta {
  key: string;
  label: string;
  unit?: string;
  valueA: number;
  valueB: number;
  delta: number;
}

export interface RouteComparisonResult {
  labelA: string;
  labelB: string;
  feasibilityA: RouteFeasibility;
  feasibilityB: RouteFeasibility;
  pointsA: number;
  pointsB: number;
  pointsDelta: number;
  baseEdgeWeightA: number;
  baseEdgeWeightB: number;
  baseEdgeWeightDelta: number;
  benefitScoreA: number;
  benefitScoreB: number;
  benefitScoreDelta: number;
  sharedNodeIds: string[];
  onlyInA: string[];
  onlyInB: string[];
  attributeDeltas: RouteAttributeDelta[];
}

function classifyFeasibility(plan: RoutePlanResult): RouteFeasibility {
  if (!plan.reachable) return "unreachable";
  if (plan.overBudget) return "over-budget";
  return "feasible";
}

/**
 * Compare two planned passive tree routes side by side (A04).
 * Reports feasibility, allocated points delta, benefit score delta, node differences, and attribute deltas.
 */
export function comparePassiveRoutes(
  labelA: string,
  planA: RoutePlanResult,
  labelB: string,
  planB: RoutePlanResult
): RouteComparisonResult {
  const setA = new Set(planA.selectedNodeIds);
  const setB = new Set(planB.selectedNodeIds);

  const sharedNodeIds: string[] = [];
  const onlyInA: string[] = [];
  const onlyInB: string[] = [];

  for (const id of setA) {
    if (setB.has(id)) {
      sharedNodeIds.push(id);
    } else {
      onlyInA.push(id);
    }
  }
  for (const id of setB) {
    if (!setA.has(id)) {
      onlyInB.push(id);
    }
  }

  const attrMap = new Map<
    string,
    { key: string; label: string; unit?: string; valueA: number; valueB: number }
  >();

  for (const item of planA.attributeSummary) {
    attrMap.set(item.key, {
      key: item.key,
      label: item.label,
      unit: item.unit,
      valueA: item.totalValue,
      valueB: 0,
    });
  }
  for (const item of planB.attributeSummary) {
    const existing = attrMap.get(item.key);
    if (existing) {
      existing.valueB = item.totalValue;
    } else {
      attrMap.set(item.key, {
        key: item.key,
        label: item.label,
        unit: item.unit,
        valueA: 0,
        valueB: item.totalValue,
      });
    }
  }

  const attributeDeltas: RouteAttributeDelta[] = Array.from(attrMap.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((entry) => ({
      ...entry,
      delta: entry.valueB - entry.valueA,
    }));

  return {
    labelA,
    labelB,
    feasibilityA: classifyFeasibility(planA),
    feasibilityB: classifyFeasibility(planB),
    pointsA: planA.allocatedPoints,
    pointsB: planB.allocatedPoints,
    pointsDelta: planB.allocatedPoints - planA.allocatedPoints,
    baseEdgeWeightA: planA.totalBaseEdgeWeight,
    baseEdgeWeightB: planB.totalBaseEdgeWeight,
    baseEdgeWeightDelta: planB.totalBaseEdgeWeight - planA.totalBaseEdgeWeight,
    benefitScoreA: planA.totalBenefitScore,
    benefitScoreB: planB.totalBenefitScore,
    benefitScoreDelta: planB.totalBenefitScore - planA.totalBenefitScore,
    sharedNodeIds,
    onlyInA,
    onlyInB,
    attributeDeltas,
  };
}
