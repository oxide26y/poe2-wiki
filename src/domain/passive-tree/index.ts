export {
  PASSIVE_TREE_SCHEMA_VERSION,
  SUPPORTED_PASSIVE_TREE_SCHEMA_MAJOR,
  SourceRefSchema,
  PassiveNodeKindSchema,
  PassiveNodeAttributeSchema,
  PassiveNodePositionSchema,
  PassiveNodeSchema,
  PassiveEdgeArcSchema,
  PassiveEdgeSchema,
  ClassStartSchema,
  PassiveTreeMetadataSchema,
  PassiveTreeGraphSchema,
  validatePassiveTreeGraph,
  type PassiveTreeErrorCode,
  type PassiveTreeValidationError,
  type PassiveTreeValidationResult,
  type SourceRef,
  type PassiveNodeKind,
  type PassiveNodeAttribute,
  type PassiveNode,
  type PassiveEdgeArc,
  type PassiveEdge,
  type ClassStart,
  type PassiveTreeMetadata,
  type PassiveTreeGraph,
} from "./schema";

export {
  buildGraphIndex,
  generateSyntheticBenchmarkGraph,
  type AdjacencyEdge,
  type PassiveGraphIndex,
  type SyntheticBenchmarkOptions,
} from "./graph";

export {
  shortestPathBfs,
  shortestPathDijkstra,
  solveSteinerApproxMst,
  solveSteinerExact,
  type PathfindingAlgorithm,
  type PathfindingEdge,
  type PathfindingResult,
  type ExactSteinerOptions,
} from "./pathfinding";

export { findShortestPathAStar, type AStarOptions, type AStarPathResult } from "./astar";

export {
  collectAttributeCatalog,
  searchPassiveNodes,
  computeHighlightedNodeIds,
  planPassiveRoute,
  type CanvasHighlightMode,
  type AttributeCatalogItem,
  type PlanRouteOptions,
  type AttributeSummaryItem,
  type RoutePlanResult,
} from "./planner";

export {
  PASSIVE_TREE_EXPORT_VERSION,
  ExportDatasetMetaSchema,
  ExportPlanConfigSchema,
  ExportAttributeSummaryItemSchema,
  ExportPlanResultSchema,
  AiAnalysisSummarySchema,
  PassiveTreeExportBundleSchema,
  createPassiveTreeExportBundle,
  validatePassiveTreeExportBundle,
  type ExportDatasetMeta,
  type ExportPlanConfig,
  type PassiveTreeExportBundle,
  type ExportValidationError,
  type ExportValidationResult,
} from "./export";

export {
  comparePassiveRoutes,
  type RouteFeasibility,
  type RouteAttributeDelta,
  type RouteComparisonResult,
} from "./compare";

export { diffPassiveTreeGraphs, type ModifiedNodeDiff, type PassiveTreeDiffResult } from "./diff";

export {
  formatPoe2Markup,
  extractPoe2Attributes,
  convertOfficialPoe2SkillTree,
  type Poe2SkillTreeNodeRaw,
  type Poe2SkillTreeClassRaw,
  type Poe2SkillTreeExportRaw,
  type ConvertOfficialPoe2Options,
} from "./poe2-export-converter";

export {
  encodeShareQueryParams,
  decodeShareQueryParams,
  type PassiveTreeShareParams,
} from "./share-url";

export {
  ASCENDANCY_CATALOG_SCHEMA_VERSION,
  AscendancyEntrySchema,
  AscendancyCatalogSchema,
  validateAscendancyCatalog,
  convertOfficialPoe2Ascendancies,
  type AscendancyEntry,
  type AscendancyCatalog,
  type AscendancyCatalogValidationResult,
} from "./ascendancy";

export {
  SAVED_BUILD_LIBRARY_VERSION,
  SAVED_BUILDS_STORAGE_KEY,
  MAX_SAVED_BUILDS,
  SavedPassiveBuildSchema,
  SavedBuildLibrarySchema,
  parseSavedBuildLibrary,
  serializeSavedBuildLibrary,
  upsertSavedBuild,
  renameSavedBuild,
  deleteSavedBuild,
  type SavedPassiveBuild,
} from "./build-library";

export { POE2_ATTRIBUTE_ZH_MAP, localizeAttributeLabel } from "./attribute-i18n";
