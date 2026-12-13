import fs from "node:fs/promises";
import path from "node:path";
import { diffPassiveTreeGraphs, validatePassiveTreeGraph } from "../src/domain/passive-tree";

async function loadAndValidate(filePath: string) {
  const resolved = path.resolve(process.cwd(), filePath);
  const raw = await fs.readFile(resolved, "utf8");
  const parsed: unknown = JSON.parse(raw);
  const res = validatePassiveTreeGraph(parsed);
  if (!res.ok) {
    const first = res.errors[0];
    throw new Error(
      `Validation failed for ${filePath}: [${first?.code ?? "ERROR"}] ${first?.path ?? "(root)"}: ${first?.message ?? "invalid"}`
    );
  }
  return res.data;
}

async function main(): Promise<void> {
  const [, , oldPath, newPath] = process.argv;
  if (!oldPath || !newPath) {
    console.error("Usage: pnpm diff:data <old-graph.json> <new-graph.json>");
    process.exitCode = 1;
    return;
  }

  const oldGraph = await loadAndValidate(oldPath);
  const newGraph = await loadAndValidate(newPath);
  const diff = diffPassiveTreeGraphs(oldGraph, newGraph);

  console.log(`Diff: ${oldPath} -> ${newPath}`);
  console.log(`hasChanges=${diff.hasChanges}`);
  console.log(
    `metadata: schemaVersionChanged=${diff.schemaVersionChanged}, gameVersionChanged=${diff.gameVersionChanged}, dataRevisionChanged=${diff.dataRevisionChanged}`
  );
  console.log(
    `nodes: +${diff.addedNodes.length} -${diff.removedNodes.length} ~${diff.modifiedNodes.length}`
  );
  console.log(`edges: +${diff.addedEdges.length} -${diff.removedEdges.length}`);
  console.log(`classStarts: +${diff.addedClassStarts.length} -${diff.removedClassStarts.length}`);
}

void main();
