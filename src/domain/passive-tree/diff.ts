import type { PassiveEdge, PassiveNode, PassiveTreeGraph } from "./schema";

export interface ModifiedNodeDiff {
  id: string;
  changedFields: string[];
}

export interface PassiveTreeDiffResult {
  schemaVersionChanged: boolean;
  gameVersionChanged: boolean;
  dataRevisionChanged: boolean;
  addedNodes: string[];
  removedNodes: string[];
  modifiedNodes: ModifiedNodeDiff[];
  addedEdges: string[];
  removedEdges: string[];
  addedClassStarts: string[];
  removedClassStarts: string[];
  hasChanges: boolean;
}

function edgeSignature(edge: PassiveEdge): string {
  if (edge.bidirectional) {
    const [a, b] = edge.from < edge.to ? [edge.from, edge.to] : [edge.to, edge.from];
    return `${a}<->${b}:w=${edge.weight}`;
  }
  return `${edge.from}->${edge.to}:w=${edge.weight}`;
}

function detectModifiedNodeFields(oldNode: PassiveNode, newNode: PassiveNode): string[] {
  const changed: string[] = [];
  if (oldNode.name !== newNode.name) changed.push("name");
  if (oldNode.kind !== newNode.kind) changed.push("kind");
  if (oldNode.cost !== newNode.cost) changed.push("cost");
  if (oldNode.position.x !== newNode.position.x || oldNode.position.y !== newNode.position.y) {
    changed.push("position");
  }
  if (JSON.stringify(oldNode.attributes) !== JSON.stringify(newNode.attributes)) {
    changed.push("attributes");
  }
  if (JSON.stringify(oldNode.tags) !== JSON.stringify(newNode.tags)) {
    changed.push("tags");
  }
  if (oldNode.description !== newNode.description) changed.push("description");
  return changed;
}

/** Compute a deterministic structural diff between two PassiveTreeGraph snapshots (G03). */
export function diffPassiveTreeGraphs(
  oldGraph: PassiveTreeGraph,
  newGraph: PassiveTreeGraph
): PassiveTreeDiffResult {
  const oldNodes = new Map(oldGraph.nodes.map((n) => [n.id, n]));
  const newNodes = new Map(newGraph.nodes.map((n) => [n.id, n]));

  const addedNodes: string[] = [];
  const removedNodes: string[] = [];
  const modifiedNodes: ModifiedNodeDiff[] = [];

  for (const [id, newNode] of newNodes.entries()) {
    const oldNode = oldNodes.get(id);
    if (!oldNode) {
      addedNodes.push(id);
    } else {
      const changedFields = detectModifiedNodeFields(oldNode, newNode);
      if (changedFields.length > 0) {
        modifiedNodes.push({ id, changedFields });
      }
    }
  }
  for (const id of oldNodes.keys()) {
    if (!newNodes.has(id)) {
      removedNodes.push(id);
    }
  }

  const oldEdgeSet = new Set(oldGraph.edges.map(edgeSignature));
  const newEdgeSet = new Set(newGraph.edges.map(edgeSignature));
  const addedEdges = Array.from(newEdgeSet)
    .filter((sig) => !oldEdgeSet.has(sig))
    .sort();
  const removedEdges = Array.from(oldEdgeSet)
    .filter((sig) => !newEdgeSet.has(sig))
    .sort();

  const oldClasses = new Set(oldGraph.classStarts.map((c) => `${c.classId}:${c.startNodeId}`));
  const newClasses = new Set(newGraph.classStarts.map((c) => `${c.classId}:${c.startNodeId}`));
  const addedClassStarts = Array.from(newClasses)
    .filter((c) => !oldClasses.has(c))
    .sort();
  const removedClassStarts = Array.from(oldClasses)
    .filter((c) => !newClasses.has(c))
    .sort();

  const schemaVersionChanged = oldGraph.metadata.schemaVersion !== newGraph.metadata.schemaVersion;
  const gameVersionChanged = oldGraph.metadata.gameVersion !== newGraph.metadata.gameVersion;
  const dataRevisionChanged = oldGraph.metadata.dataRevision !== newGraph.metadata.dataRevision;

  addedNodes.sort();
  removedNodes.sort();
  modifiedNodes.sort((a, b) => a.id.localeCompare(b.id));

  const hasChanges =
    schemaVersionChanged ||
    gameVersionChanged ||
    dataRevisionChanged ||
    addedNodes.length > 0 ||
    removedNodes.length > 0 ||
    modifiedNodes.length > 0 ||
    addedEdges.length > 0 ||
    removedEdges.length > 0 ||
    addedClassStarts.length > 0 ||
    removedClassStarts.length > 0;

  return {
    schemaVersionChanged,
    gameVersionChanged,
    dataRevisionChanged,
    addedNodes,
    removedNodes,
    modifiedNodes,
    addedEdges,
    removedEdges,
    addedClassStarts,
    removedClassStarts,
    hasChanges,
  };
}
