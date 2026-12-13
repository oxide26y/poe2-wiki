import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { convertOfficialPoe2Classes } from "../../src/domain/classes";
import type { Poe2SkillTreeExportRaw } from "../../src/domain/passive-tree";

interface CliArgs {
  input: string;
  out: string;
  gameVersion: string;
  commit?: string;
  accessedAt: string;
  dataRevision: number;
  scale: number;
}

function parseArgs(argv: string[]): CliArgs {
  let input = "";
  let out = "data/classes/poe2-1.0.0.json";
  let gameVersion = "1.0.0";
  let commit: string | undefined;
  let accessedAt = new Date().toISOString().slice(0, 10);
  let dataRevision = 1;
  let scale = 0.1;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === "--input" && next) {
      input = next;
      i++;
    } else if (arg === "--out" && next) {
      out = next;
      i++;
    } else if (arg === "--game-version" && next) {
      gameVersion = next;
      i++;
    } else if (arg === "--commit" && next) {
      commit = next;
      i++;
    } else if (arg === "--accessed-at" && next) {
      accessedAt = next;
      i++;
    } else if (arg === "--revision" && next) {
      dataRevision = Number(next);
      i++;
    } else if (arg === "--scale" && next) {
      scale = Number(next);
      i++;
    }
  }

  if (!input) {
    throw new Error(
      "Usage: pnpm import:poe2-classes --input <raw-data.json> [--out <out.json>] [--game-version 1.0.0] [--commit <sha>] [--accessed-at YYYY-MM-DD]"
    );
  }

  return { input, out, gameVersion, commit, accessedAt, dataRevision, scale };
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const inputPath = path.resolve(process.cwd(), args.input);
  const outputPath = path.resolve(process.cwd(), args.out);

  const rawText = await readFile(inputPath, "utf8");
  const rawJson = JSON.parse(rawText) as Poe2SkillTreeExportRaw;

  const catalog = convertOfficialPoe2Classes(rawJson, {
    gameVersion: args.gameVersion,
    accessedAt: args.accessedAt,
    upstreamCommit: args.commit,
    dataRevision: args.dataRevision,
    coordinateScale: args.scale,
  });

  await mkdir(path.dirname(outputPath), { recursive: true });
  const serialized = JSON.stringify(catalog);
  await writeFile(outputPath, serialized, "utf8");

  const ascCount = catalog.classes.reduce((acc, item) => acc + item.ascendancies.length, 0);
  console.log(
    `[OK] Exported official PoE2 ${catalog.gameVersion} classes -> ${args.out} (${catalog.classes.length} classes, ${ascCount} ascendancies, ${(serialized.length / 1024).toFixed(1)} KB)`
  );
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[FAIL] import-poe2-classes: ${message}`);
  process.exit(1);
});
