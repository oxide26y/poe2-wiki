import {
  generateSyntheticBenchmarkGraph,
  validatePassiveTreeExportBundle,
  validatePassiveTreeGraph,
  type AscendancyEntry,
  type ExportPlanConfig,
  type PassiveTreeErrorCode,
  type PassiveTreeGraph,
} from "@/domain/passive-tree";

export interface PassiveTreeDataset {
  datasetId: string;
  label: string;
  origin: "builtin-sample" | "verified-official" | "synthetic-benchmark" | "user-import";
  isSample: boolean;
  licenseVerified: boolean;
  graph: PassiveTreeGraph;
}

export interface PassiveTreeImportError {
  code: string;
  path: string;
  message: string;
}

export type PassiveTreeImportResult =
  | {
      ok: true;
      dataset: PassiveTreeDataset;
      restoredPlanConfig?: ExportPlanConfig;
    }
  | { ok: false; errors: PassiveTreeImportError[] };

const ERROR_CODE_LABELS: Record<PassiveTreeErrorCode, string> = {
  SCHEMA_VALIDATION_ERROR: "字段格式校验失败",
  INCOMPATIBLE_SCHEMA_VERSION: "Schema 主版本不兼容",
  DUPLICATE_NODE_ID: "节点 ID 重复",
  DUPLICATE_CLASS_ID: "职业起点 classId 重复",
  INVALID_CLASS_START: "职业起点引用的 startNodeId 不存在",
  DANGLING_EDGE: "悬空边（端点节点不存在）",
  SELF_LOOP_EDGE: "不允许自环边",
  DUPLICATE_EDGE: "存在重复连线",
  UNVERIFIED_METADATA_INCOMPLETE: "已核实状态元数据不完整",
  SAMPLE_FLAG_MISMATCH: "示例标记与状态字段不一致",
};

function isLicenseVerified(graph: PassiveTreeGraph): boolean {
  return graph.metadata.status === "verified" && !graph.metadata.isSample;
}

/** Wrap an official PoE2 verified ascendancy subtree into a unified PassiveTreeDataset. */
export function createAscendancyDataset(entry: AscendancyEntry): PassiveTreeDataset {
  const validated = validatePassiveTreeGraph(entry.graph);
  if (!validated.ok) {
    const first = validated.errors[0];
    throw new Error(
      `Invalid ascendancy graph (${entry.ascendancyId}): [${first?.code ?? "SCHEMA_VALIDATION_ERROR"}] ${first?.path ?? "(root)"}: ${first?.message ?? "unknown"}`
    );
  }

  return {
    datasetId: `ascendancy-${entry.ascendancyId}`,
    label: `${entry.className} · ${entry.name} 升华盘（${validated.data.nodes.length} 节点）`,
    origin: "verified-official",
    isSample: validated.data.metadata.isSample,
    licenseVerified: isLicenseVerified(validated.data),
    graph: validated.data,
  };
}

/** Wrap an official PoE2 verified passive tree graph into a unified PassiveTreeDataset. */
export function createOfficialPassiveTreeDataset(
  officialGraph: PassiveTreeGraph
): PassiveTreeDataset {
  const validated = validatePassiveTreeGraph(officialGraph);
  if (!validated.ok) {
    const first = validated.errors[0];
    throw new Error(
      `Invalid official passive tree graph: [${first?.code ?? "SCHEMA_VALIDATION_ERROR"}] ${first?.path ?? "(root)"}: ${first?.message ?? "unknown"}`
    );
  }

  return {
    datasetId: `official-poe2-${validated.data.metadata.gameVersion}`,
    label: `PoE2 ${validated.data.metadata.gameVersion} 官方天赋树（${validated.data.nodes.length} 节点）`,
    origin: "verified-official",
    isSample: validated.data.metadata.isSample,
    licenseVerified: isLicenseVerified(validated.data),
    graph: validated.data,
  };
}

/** Wrap a server-loaded built-in sample graph into a unified PassiveTreeDataset (D04). */
export function createBuiltinSampleDataset(sampleGraph: PassiveTreeGraph): PassiveTreeDataset {
  const validated = validatePassiveTreeGraph(sampleGraph);
  if (!validated.ok) {
    const first = validated.errors[0];
    throw new Error(
      `Invalid built-in sample graph: [${first?.code ?? "SCHEMA_VALIDATION_ERROR"}] ${first?.path ?? "(root)"}: ${first?.message ?? "unknown"}`
    );
  }

  return {
    datasetId: "builtin-sample-10",
    label: `内置示例图（${validated.data.nodes.length} 节点）`,
    origin: "builtin-sample",
    isSample: validated.data.metadata.isSample,
    licenseVerified: isLicenseVerified(validated.data),
    graph: validated.data,
  };
}

/** Generate an explicitly labeled synthetic benchmark dataset for S1 scale testing (D04). */
export function createSyntheticDataset(preset: 500 | 1600): PassiveTreeDataset {
  const graph =
    preset === 500
      ? generateSyntheticBenchmarkGraph({ rings: 10, sectors: 50 })
      : generateSyntheticBenchmarkGraph({ rings: 25, sectors: 64 });

  return {
    datasetId: `synthetic-${preset}`,
    label: `合成压测图（${graph.nodes.length} 节点）`,
    origin: "synthetic-benchmark",
    isSample: true,
    licenseVerified: false,
    graph,
  };
}

/**
 * Parse and validate user-uploaded JSON (either raw D03 PassiveTreeGraph or D06 ExportBundle).
 * Returns restoredPlanConfig when importing an exported D06 bundle for round-trip parity (D05 + D06).
 */
export function parseAndImportPassiveTreeJson(
  rawText: string,
  fileName = "imported-graph.json"
): PassiveTreeImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch (error) {
    return {
      ok: false,
      errors: [
        {
          code: "INVALID_JSON",
          path: "(root)",
          message: `[INVALID_JSON] (root): JSON 格式错误（${
            error instanceof Error ? error.message : "无法解析"
          }）`,
        },
      ],
    };
  }

  if (
    typeof parsed === "object" &&
    parsed !== null &&
    Object.prototype.hasOwnProperty.call(parsed, "exportVersion")
  ) {
    const bundleValidation = validatePassiveTreeExportBundle(parsed);
    if (!bundleValidation.ok) {
      return {
        ok: false,
        errors: bundleValidation.errors.map((err) => ({
          code: "INVALID_EXPORT_BUNDLE",
          path: err.path,
          message: `[INVALID_EXPORT_BUNDLE] ${err.path}: 规划导出包校验失败 — ${err.message}`,
        })),
      };
    }

    const bundle = bundleValidation.data;
    return {
      ok: true,
      dataset: {
        datasetId: `import-${fileName}`,
        label: `导入方案：${fileName}（${bundle.graph.nodes.length} 节点）`,
        origin: "user-import",
        isSample: bundle.graph.metadata.isSample,
        licenseVerified: isLicenseVerified(bundle.graph),
        graph: bundle.graph,
      },
      restoredPlanConfig: bundle.planConfig,
    };
  }

  const validation = validatePassiveTreeGraph(parsed);
  if (!validation.ok) {
    return {
      ok: false,
      errors: validation.errors.map((err) => {
        const label = ERROR_CODE_LABELS[err.code] ?? "校验失败";
        return {
          code: err.code,
          path: err.path,
          message: `[${err.code}] ${err.path}: ${label} — ${err.message}`,
        };
      }),
    };
  }

  const graph = validation.data;
  return {
    ok: true,
    dataset: {
      datasetId: `import-${fileName}`,
      label: `导入文件：${fileName}（${graph.nodes.length} 节点）`,
      origin: "user-import",
      isSample: graph.metadata.isSample,
      licenseVerified: isLicenseVerified(graph),
      graph,
    },
  };
}
