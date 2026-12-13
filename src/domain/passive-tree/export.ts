import { z } from "zod";
import type { RoutePlanResult } from "./planner";
import { PassiveTreeGraphSchema, type PassiveTreeGraph } from "./schema";

export const PASSIVE_TREE_EXPORT_VERSION = "1.0.0" as const;

export const ExportDatasetMetaSchema = z.object({
  datasetId: z.string().trim().min(1),
  label: z.string().trim().min(1),
  origin: z.enum(["builtin-sample", "verified-official", "synthetic-benchmark", "user-import"]),
  isSample: z.boolean(),
  licenseVerified: z.boolean(),
});

export const ExportPlanConfigSchema = z.object({
  startNodeId: z.string().trim().min(1),
  targetNodeIds: z.array(z.string().trim().min(1)),
  pointBudget: z.number().int().min(0).nullable(),
  benefitWeights: z.record(
    z.string(),
    z
      .number()
      .refine(Number.isFinite, "Benefit weight must be finite.")
      .refine((v) => v >= 0, "Benefit weight must be non-negative.")
  ),
  benefitStrength: z.number().min(0).max(0.85),
});

export const ExportAttributeSummaryItemSchema = z.object({
  key: z.string().trim().min(1),
  label: z.string().trim().min(1),
  totalValue: z.number().refine(Number.isFinite),
  unit: z.string().optional(),
  weight: z.number().refine(Number.isFinite),
  weightedScore: z.number().refine(Number.isFinite),
});

export const ExportPlanResultSchema = z.object({
  reachable: z.boolean(),
  unreachableTargets: z.array(z.string()),
  selectedNodeIds: z.array(z.string()),
  selectedEdges: z.array(
    z.object({
      from: z.string().trim().min(1),
      to: z.string().trim().min(1),
      weight: z
        .number()
        .refine(Number.isFinite)
        .refine((v) => v >= 0),
    })
  ),
  allocatedPoints: z.number().int().min(0),
  totalBaseEdgeWeight: z
    .number()
    .refine(Number.isFinite)
    .refine((v) => v >= 0),
  totalEffectiveWeight: z
    .number()
    .refine(Number.isFinite)
    .refine((v) => v >= 0),
  totalBenefitScore: z
    .number()
    .refine(Number.isFinite)
    .refine((v) => v >= 0),
  overBudget: z.boolean(),
  overBudgetBy: z.number().int().min(0),
  attributeSummary: z.array(ExportAttributeSummaryItemSchema),
});

export const AiAnalysisSummarySchema = z.object({
  summaryText: z.string().min(1),
  constraints: z.array(z.string()),
  keyStats: z.object({
    allocatedPoints: z.number().int().min(0),
    pointBudget: z.number().int().min(0).nullable(),
    overBudget: z.boolean(),
    targetCount: z.number().int().min(0),
    totalBenefitScore: z.number().refine(Number.isFinite),
  }),
  caveats: z.array(z.string()),
});

export const PassiveTreeExportBundleSchema = z.object({
  exportVersion: z.literal(PASSIVE_TREE_EXPORT_VERSION),
  exportedAt: z.string().trim().min(1),
  datasetMeta: ExportDatasetMetaSchema,
  graph: PassiveTreeGraphSchema,
  planConfig: ExportPlanConfigSchema,
  planResult: ExportPlanResultSchema,
  aiAnalysisSummary: AiAnalysisSummarySchema,
});

export type ExportDatasetMeta = z.infer<typeof ExportDatasetMetaSchema>;
export type ExportPlanConfig = z.infer<typeof ExportPlanConfigSchema>;
export type PassiveTreeExportBundle = z.infer<typeof PassiveTreeExportBundleSchema>;

export interface ExportValidationError {
  path: string;
  message: string;
}

export type ExportValidationResult =
  { ok: true; data: PassiveTreeExportBundle } | { ok: false; errors: ExportValidationError[] };

/** Build a D06 self-contained export bundle with graph, weights, budget, sources, and AI summary. */
export function createPassiveTreeExportBundle(params: {
  datasetMeta: ExportDatasetMeta;
  graph: PassiveTreeGraph;
  planConfig: ExportPlanConfig;
  planResult: RoutePlanResult;
  exportedAt?: string;
}): PassiveTreeExportBundle {
  const { datasetMeta, graph, planConfig, planResult } = params;
  const exportedAt = params.exportedAt ?? new Date().toISOString();

  const statusNote = !planResult.reachable
    ? `目标不可达（缺失/孤立目标：${planResult.unreachableTargets.join(", ")}）`
    : planResult.overBudget
      ? `已连通，已分配 ${planResult.allocatedPoints} 点（超出预算 ${planResult.overBudgetBy} 点）`
      : `已连通，已分配 ${planResult.allocatedPoints} 点`;

  const caveats = ["多目标路线基于 MST 2-近似算法（ADR-006），不保证在所有图结构上为全局最优解。"];
  if (datasetMeta.isSample || graph.metadata.isSample) {
    caveats.push(
      "当前数据为示例/合成验证数据（isSample=true），不代表真实《流放之路 2》游戏数值。"
    );
  }

  return {
    exportVersion: PASSIVE_TREE_EXPORT_VERSION,
    exportedAt,
    datasetMeta,
    graph,
    planConfig,
    planResult: {
      reachable: planResult.reachable,
      unreachableTargets: planResult.unreachableTargets,
      selectedNodeIds: planResult.selectedNodeIds,
      selectedEdges: planResult.selectedEdges,
      allocatedPoints: planResult.allocatedPoints,
      totalBaseEdgeWeight: planResult.totalBaseEdgeWeight,
      totalEffectiveWeight: planResult.totalEffectiveWeight,
      totalBenefitScore: planResult.totalBenefitScore,
      overBudget: planResult.overBudget,
      overBudgetBy: planResult.overBudgetBy,
      attributeSummary: planResult.attributeSummary,
    },
    aiAnalysisSummary: {
      summaryText: `起点 ${planConfig.startNodeId}，目标 ${planConfig.targetNodeIds.length} 个：${statusNote}，加权收益分 ${planResult.totalBenefitScore.toFixed(1)}。`,
      constraints: [
        `gameVersion=${graph.metadata.gameVersion}`,
        `schemaVersion=${graph.metadata.schemaVersion}`,
        `sources=${graph.metadata.sources.map((s) => s.name).join("; ")}`,
      ],
      keyStats: {
        allocatedPoints: planResult.allocatedPoints,
        pointBudget: planConfig.pointBudget,
        overBudget: planResult.overBudget,
        targetCount: planConfig.targetNodeIds.length,
        totalBenefitScore: planResult.totalBenefitScore,
      },
      caveats,
    },
  };
}

/** Validate an imported or generated D06 export bundle against PassiveTreeExportBundleSchema. */
export function validatePassiveTreeExportBundle(input: unknown): ExportValidationResult {
  const parsed = PassiveTreeExportBundleSchema.safeParse(input);
  if (parsed.success) {
    return { ok: true, data: parsed.data };
  }

  return {
    ok: false,
    errors: parsed.error.issues.map((issue) => ({
      path: issue.path.length > 0 ? issue.path.join(".") : "(root)",
      message: issue.message,
    })),
  };
}
