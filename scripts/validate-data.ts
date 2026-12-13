import fs from "node:fs/promises";
import path from "node:path";
import { validateClassCatalog } from "../src/domain/classes";
import { validateDataManifest } from "../src/domain/manifest/schema";
import { validateAscendancyCatalog, validatePassiveTreeGraph } from "../src/domain/passive-tree";
import { validateSkillCatalog } from "../src/domain/skills";

async function main(): Promise<void> {
  const rootDir = process.cwd();
  let hasErrors = false;

  // 1. Validate data/manifest.json
  const manifestPath = path.join(rootDir, "data", "manifest.json");
  try {
    const manifestRaw = await fs.readFile(manifestPath, "utf8");
    const manifestJson: unknown = JSON.parse(manifestRaw);
    const manifestResult = validateDataManifest(manifestJson);

    if (manifestResult.ok) {
      console.log(
        `[PASS] data/manifest.json (schema=${manifestResult.data.schemaVersion}, status=${manifestResult.data.status}, isSample=${manifestResult.data.isSample})`
      );
    } else {
      hasErrors = true;
      console.error("[FAIL] data/manifest.json");
      for (const err of manifestResult.errors) {
        console.error(`  - ${err.path}: ${err.message}`);
      }
    }
  } catch (error) {
    hasErrors = true;
    console.error("[FAIL] data/manifest.json:", error instanceof Error ? error.message : error);
  }

  // 2. Validate all JSON files in data/passive-tree/
  const passiveTreeDir = path.join(rootDir, "data", "passive-tree");
  try {
    const entries = await fs.readdir(passiveTreeDir, { withFileTypes: true });
    const jsonFiles = entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
      .map((entry) => entry.name)
      .sort();

    if (jsonFiles.length === 0) {
      hasErrors = true;
      console.error("[FAIL] No JSON files found in data/passive-tree/");
    }

    for (const fileName of jsonFiles) {
      const fullPath = path.join(passiveTreeDir, fileName);
      const relPath = `data/passive-tree/${fileName}`;
      try {
        const raw = await fs.readFile(fullPath, "utf8");
        const json: unknown = JSON.parse(raw);
        const result = validatePassiveTreeGraph(json);

        if (result.ok) {
          console.log(
            `[PASS] ${relPath} (nodes=${result.data.nodes.length}, edges=${result.data.edges.length}, classStarts=${result.data.classStarts.length}, status=${result.data.metadata.status})`
          );
        } else {
          hasErrors = true;
          console.error(`[FAIL] ${relPath}`);
          for (const err of result.errors) {
            console.error(`  - [${err.code}] ${err.path}: ${err.message}`);
          }
        }
      } catch (error) {
        hasErrors = true;
        console.error(`[FAIL] ${relPath}:`, error instanceof Error ? error.message : error);
      }
    }
  } catch (error) {
    hasErrors = true;
    console.error("[FAIL] data/passive-tree:", error instanceof Error ? error.message : error);
  }

  if (!hasErrors) {
    // 3. Validate data/ascendancies/*.json
    const ascDir = path.join(rootDir, "data", "ascendancies");
    try {
      const ascEntries = await fs.readdir(ascDir, { withFileTypes: true });
      const ascFiles = ascEntries
        .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
        .map((entry) => entry.name)
        .sort();

      for (const fileName of ascFiles) {
        const fullPath = path.join(ascDir, fileName);
        const relPath = `data/ascendancies/${fileName}`;
        try {
          const raw = await fs.readFile(fullPath, "utf8");
          const json: unknown = JSON.parse(raw);
          const ascResult = validateAscendancyCatalog(json);
          if (ascResult.ok) {
            const totalNodes = ascResult.data.ascendancies.reduce(
              (sum, item) => sum + item.graph.nodes.length,
              0
            );
            console.log(
              `[PASS] ${relPath} (ascendancies=${ascResult.data.ascendancies.length}, totalNodes=${totalNodes})`
            );
          } else {
            hasErrors = true;
            console.error(`[FAIL] ${relPath}`);
            for (const err of ascResult.errors) {
              console.error(`  - [${err.code}] ${err.path}: ${err.message}`);
            }
          }
        } catch (error) {
          hasErrors = true;
          console.error(`[FAIL] ${relPath}:`, error instanceof Error ? error.message : error);
        }
      }
    } catch {
      // data/ascendancies is optional when not created yet
    }
  }

  if (!hasErrors) {
    // 4. Validate data/classes/*.json
    const clsDir = path.join(rootDir, "data", "classes");
    try {
      const clsEntries = await fs.readdir(clsDir, { withFileTypes: true });
      const clsFiles = clsEntries
        .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
        .map((entry) => entry.name)
        .sort();

      for (const fileName of clsFiles) {
        const fullPath = path.join(clsDir, fileName);
        const relPath = `data/classes/${fileName}`;
        try {
          const raw = await fs.readFile(fullPath, "utf8");
          const json: unknown = JSON.parse(raw);
          const clsResult = validateClassCatalog(json);
          if (clsResult.ok) {
            const ascTotal = clsResult.data.classes.reduce(
              (sum, item) => sum + item.ascendancies.length,
              0
            );
            console.log(
              `[PASS] ${relPath} (classes=${clsResult.data.classes.length}, ascendancies=${ascTotal})`
            );
          } else {
            hasErrors = true;
            console.error(`[FAIL] ${relPath}`);
            for (const err of clsResult.errors) {
              console.error(`  - [${err.code}] ${err.path}: ${err.message}`);
            }
          }
        } catch (error) {
          hasErrors = true;
          console.error(`[FAIL] ${relPath}:`, error instanceof Error ? error.message : error);
        }
      }
    } catch {
      // data/classes is optional when not created yet
    }
  }

  if (!hasErrors) {
    // 5. Validate data/skills/*.json
    const skillDir = path.join(rootDir, "data", "skills");
    try {
      const skillEntries = await fs.readdir(skillDir, { withFileTypes: true });
      const skillFiles = skillEntries
        .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
        .map((entry) => entry.name)
        .sort();

      for (const fileName of skillFiles) {
        const fullPath = path.join(skillDir, fileName);
        const relPath = `data/skills/${fileName}`;
        try {
          const raw = await fs.readFile(fullPath, "utf8");
          const json: unknown = JSON.parse(raw);
          const skillResult = validateSkillCatalog(json);
          if (skillResult.ok) {
            const activeCount = skillResult.data.gems.filter((g) => g.category === "active").length;
            const supportCount = skillResult.data.gems.length - activeCount;
            console.log(
              `[PASS] ${relPath} (gems=${skillResult.data.gems.length}, active=${activeCount}, support=${supportCount})`
            );
          } else {
            hasErrors = true;
            console.error(`[FAIL] ${relPath}`);
            for (const err of skillResult.errors) {
              console.error(`  - [${err.code}] ${err.path}: ${err.message}`);
            }
          }
        } catch (error) {
          hasErrors = true;
          console.error(`[FAIL] ${relPath}:`, error instanceof Error ? error.message : error);
        }
      }
    } catch {
      // data/skills is optional when not created yet
    }
  }

  if (hasErrors) {
    process.exitCode = 1;
  }
}

void main();
