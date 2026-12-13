import { z } from "zod";

export const PASSIVE_TREE_SCHEMA_VERSION = "1.0.0" as const;
export const SUPPORTED_PASSIVE_TREE_SCHEMA_MAJOR = 1 as const;

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SEMVER_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/;

export type PassiveTreeErrorCode =
  | "SCHEMA_VALIDATION_ERROR"
  | "INCOMPATIBLE_SCHEMA_VERSION"
  | "DUPLICATE_NODE_ID"
  | "DUPLICATE_CLASS_ID"
  | "INVALID_CLASS_START"
  | "DANGLING_EDGE"
  | "SELF_LOOP_EDGE"
  | "DUPLICATE_EDGE"
  | "UNVERIFIED_METADATA_INCOMPLETE"
  | "SAMPLE_FLAG_MISMATCH";

export interface PassiveTreeValidationError {
  code: PassiveTreeErrorCode;
  path: string;
  message: string;
}

export const SourceRefSchema = z.object({
  name: z.string().trim().min(1, "Source name must not be empty."),
  url: z
    .string()
    .trim()
    .url("Source url must be a valid URL.")
    .refine((val) => /^https?:\/\//i.test(val), "Source url must use http or https.")
    .optional(),
  license: z.string().trim().min(1).optional(),
  attribution: z.string().trim().min(1).optional(),
  accessedAt: z.string().trim().regex(ISO_DATE_RE, "accessedAt must use YYYY-MM-DD.").optional(),
  note: z.string().trim().min(1).optional(),
});

export const PassiveNodeKindSchema = z.enum([
  "class_start",
  "small",
  "notable",
  "keystone",
  "mastery",
  "jewel_socket",
]);

export const PassiveNodeAttributeSchema = z.object({
  key: z.string().trim().min(1, "Attribute key must not be empty."),
  label: z.string().trim().min(1, "Attribute label must not be empty."),
  value: z.number().refine(Number.isFinite, "Attribute value must be finite."),
  unit: z.string().trim().min(1).optional(),
});

export const PassiveNodePositionSchema = z.object({
  x: z.number().refine(Number.isFinite, "Position x must be a finite number."),
  y: z.number().refine(Number.isFinite, "Position y must be a finite number."),
});

export const PassiveNodeSchema = z.object({
  id: z.string().trim().min(1, "Node id must not be empty."),
  name: z.string().trim().min(1, "Node name must not be empty."),
  kind: PassiveNodeKindSchema,
  position: PassiveNodePositionSchema,
  cost: z.number().int().min(0, "Node cost must be a non-negative integer.").default(1),
  attributes: z.array(PassiveNodeAttributeSchema).default([]),
  tags: z.array(z.string().trim().min(1)).default([]),
  classId: z.string().trim().min(1).optional(),
  description: z.string().trim().min(1).optional(),
});

export const PassiveEdgeArcSchema = z.object({
  cx: z.number().refine(Number.isFinite, "Arc center cx must be finite."),
  cy: z.number().refine(Number.isFinite, "Arc center cy must be finite."),
  radius: z
    .number()
    .refine(Number.isFinite, "Arc radius must be finite.")
    .refine((val) => val > 0, "Arc radius must be positive."),
});

export const PassiveEdgeSchema = z.object({
  from: z.string().trim().min(1, "Edge 'from' node id must not be empty."),
  to: z.string().trim().min(1, "Edge 'to' node id must not be empty."),
  bidirectional: z.boolean().default(true),
  weight: z
    .number()
    .refine(Number.isFinite, "Edge weight must be finite.")
    .refine((val) => val >= 0, "Edge weight must be non-negative.")
    .default(1),
  arc: PassiveEdgeArcSchema.optional(),
});

export const ClassStartSchema = z.object({
  classId: z.string().trim().min(1, "classId must not be empty."),
  name: z.string().trim().min(1, "Class name must not be empty."),
  startNodeId: z.string().trim().min(1, "startNodeId must not be empty."),
});

export const PassiveTreeMetadataSchema = z.object({
  schemaVersion: z.string().trim().regex(SEMVER_RE, "schemaVersion must be valid semver."),
  gameVersion: z.string().trim(),
  dataRevision: z.number().int().min(0, "dataRevision must be a non-negative integer."),
  updatedAt: z.string().trim().regex(ISO_DATE_RE, "updatedAt must use YYYY-MM-DD."),
  lastVerifiedAt: z
    .string()
    .trim()
    .regex(ISO_DATE_RE, "lastVerifiedAt must use YYYY-MM-DD.")
    .optional(),
  status: z.enum(["sample", "draft", "verified"]),
  isSample: z.boolean(),
  sources: z.array(SourceRefSchema),
  disclaimer: z.string().trim().min(1).optional(),
});

function addDomainIssue(
  ctx: z.RefinementCtx,
  code: PassiveTreeErrorCode,
  path: Array<string | number>,
  message: string
): void {
  ctx.addIssue({
    code: "custom",
    path,
    message,
    params: { errorCode: code },
  });
}

export const PassiveTreeGraphSchema = z
  .object({
    metadata: PassiveTreeMetadataSchema,
    classStarts: z.array(ClassStartSchema).min(1, "At least one classStart is required."),
    nodes: z.array(PassiveNodeSchema).min(1, "At least one node is required."),
    edges: z.array(PassiveEdgeSchema),
  })
  .superRefine((graph, ctx) => {
    // 1. Check compatible schemaVersion major version
    const majorPart = Number(graph.metadata.schemaVersion.split(".")[0]);
    if (majorPart !== SUPPORTED_PASSIVE_TREE_SCHEMA_MAJOR) {
      addDomainIssue(
        ctx,
        "INCOMPATIBLE_SCHEMA_VERSION",
        ["metadata", "schemaVersion"],
        `Unsupported schemaVersion major ${majorPart}; expected ${SUPPORTED_PASSIVE_TREE_SCHEMA_MAJOR}.x.x.`
      );
    }

    // 2. Check metadata status / isSample invariants
    if (graph.metadata.status === "sample" && !graph.metadata.isSample) {
      addDomainIssue(
        ctx,
        "SAMPLE_FLAG_MISMATCH",
        ["metadata", "isSample"],
        'metadata.status="sample" requires metadata.isSample to be true.'
      );
    }

    if (graph.metadata.status === "verified") {
      if (graph.metadata.isSample) {
        addDomainIssue(
          ctx,
          "UNVERIFIED_METADATA_INCOMPLETE",
          ["metadata", "isSample"],
          'metadata.status="verified" cannot have metadata.isSample=true.'
        );
      }
      if (graph.metadata.gameVersion.trim().length === 0) {
        addDomainIssue(
          ctx,
          "UNVERIFIED_METADATA_INCOMPLETE",
          ["metadata", "gameVersion"],
          'metadata.status="verified" requires a non-empty gameVersion.'
        );
      }
      if (!graph.metadata.lastVerifiedAt) {
        addDomainIssue(
          ctx,
          "UNVERIFIED_METADATA_INCOMPLETE",
          ["metadata", "lastVerifiedAt"],
          'metadata.status="verified" requires lastVerifiedAt.'
        );
      }
      if (graph.metadata.sources.length === 0) {
        addDomainIssue(
          ctx,
          "UNVERIFIED_METADATA_INCOMPLETE",
          ["metadata", "sources"],
          'metadata.status="verified" requires at least one source entry.'
        );
      }
    }

    // 3. Enforce unique node IDs
    const nodeIds = new Set<string>();
    graph.nodes.forEach((node, index) => {
      if (nodeIds.has(node.id)) {
        addDomainIssue(
          ctx,
          "DUPLICATE_NODE_ID",
          ["nodes", index, "id"],
          `Duplicate node id "${node.id}".`
        );
      } else {
        nodeIds.add(node.id);
      }
    });

    // 4. Enforce unique classIds and valid startNodeIds
    const classIds = new Set<string>();
    graph.classStarts.forEach((classStart, index) => {
      if (classIds.has(classStart.classId)) {
        addDomainIssue(
          ctx,
          "DUPLICATE_CLASS_ID",
          ["classStarts", index, "classId"],
          `Duplicate classId "${classStart.classId}".`
        );
      } else {
        classIds.add(classStart.classId);
      }

      if (!nodeIds.has(classStart.startNodeId)) {
        addDomainIssue(
          ctx,
          "INVALID_CLASS_START",
          ["classStarts", index, "startNodeId"],
          `classStart "${classStart.classId}" references missing startNodeId "${classStart.startNodeId}".`
        );
      }
    });

    // 5. Enforce valid edge endpoints, no self-loops, and no duplicates
    const directedEdges = new Set<string>();
    const undirectedEdges = new Set<string>();

    graph.edges.forEach((edge, index) => {
      if (!nodeIds.has(edge.from)) {
        addDomainIssue(
          ctx,
          "DANGLING_EDGE",
          ["edges", index, "from"],
          `Edge "from" references missing node "${edge.from}".`
        );
      }
      if (!nodeIds.has(edge.to)) {
        addDomainIssue(
          ctx,
          "DANGLING_EDGE",
          ["edges", index, "to"],
          `Edge "to" references missing node "${edge.to}".`
        );
      }
      if (edge.from === edge.to) {
        addDomainIssue(
          ctx,
          "SELF_LOOP_EDGE",
          ["edges", index],
          `Self-loop edge on node "${edge.from}" is not allowed.`
        );
        return;
      }

      const forwardKey = `${edge.from}->${edge.to}`;
      const reverseKey = `${edge.to}->${edge.from}`;
      const unorderedKey =
        edge.from < edge.to ? `${edge.from}<->${edge.to}` : `${edge.to}<->${edge.from}`;

      if (edge.bidirectional) {
        if (
          undirectedEdges.has(unorderedKey) ||
          directedEdges.has(forwardKey) ||
          directedEdges.has(reverseKey)
        ) {
          addDomainIssue(
            ctx,
            "DUPLICATE_EDGE",
            ["edges", index],
            `Duplicate bidirectional edge between "${edge.from}" and "${edge.to}".`
          );
        } else {
          undirectedEdges.add(unorderedKey);
          directedEdges.add(forwardKey);
          directedEdges.add(reverseKey);
        }
      } else {
        if (directedEdges.has(forwardKey) || undirectedEdges.has(unorderedKey)) {
          addDomainIssue(
            ctx,
            "DUPLICATE_EDGE",
            ["edges", index],
            `Duplicate directed edge from "${edge.from}" to "${edge.to}".`
          );
        } else {
          directedEdges.add(forwardKey);
        }
      }
    });
  });

export type SourceRef = z.infer<typeof SourceRefSchema>;
export type PassiveNodeKind = z.infer<typeof PassiveNodeKindSchema>;
export type PassiveNodeAttribute = z.infer<typeof PassiveNodeAttributeSchema>;
export type PassiveNode = z.infer<typeof PassiveNodeSchema>;
export type PassiveEdgeArc = z.infer<typeof PassiveEdgeArcSchema>;
export type PassiveEdge = z.infer<typeof PassiveEdgeSchema>;
export type ClassStart = z.infer<typeof ClassStartSchema>;
export type PassiveTreeMetadata = z.infer<typeof PassiveTreeMetadataSchema>;
export type PassiveTreeGraph = z.infer<typeof PassiveTreeGraphSchema>;

export type PassiveTreeValidationResult =
  { ok: true; data: PassiveTreeGraph } | { ok: false; errors: PassiveTreeValidationError[] };

function extractErrorCode(issue: z.core.$ZodIssue): PassiveTreeErrorCode {
  if (issue.code === "custom" && issue.params && typeof issue.params.errorCode === "string") {
    return issue.params.errorCode as PassiveTreeErrorCode;
  }
  return "SCHEMA_VALIDATION_ERROR";
}

/** Validate an unknown input against PassiveTreeGraphSchema and structural graph invariants. */
export function validatePassiveTreeGraph(input: unknown): PassiveTreeValidationResult {
  const parsed = PassiveTreeGraphSchema.safeParse(input);
  if (parsed.success) {
    return { ok: true, data: parsed.data };
  }

  return {
    ok: false,
    errors: parsed.error.issues.map((issue) => ({
      code: extractErrorCode(issue),
      path: issue.path.length > 0 ? issue.path.join(".") : "(root)",
      message: issue.message,
    })),
  };
}
