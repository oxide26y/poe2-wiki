import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parsePobGemsLua } from "../../src/domain/skills";

const DEFAULT_COMMIT = "868135ae474ee4014a32e3bd6a4a1d7a6e1ad4e9";

interface CliArgs {
  input?: string;
  out: string;
  gameVersion: string;
  commit: string;
  accessedAt: string;
}

function parseArgs(argv: string[]): CliArgs {
  let input: string | undefined;
  let out = "data/skills/poe2-1.0.0.json";
  let gameVersion = "1.0.0";
  let commit = DEFAULT_COMMIT;
  let accessedAt = new Date().toISOString().slice(0, 10);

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
    }
  }

  return { input, out, gameVersion, commit, accessedAt };
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const outputPath = path.resolve(process.cwd(), args.out);

  let luaSource: string;
  if (args.input) {
    luaSource = await readFile(path.resolve(process.cwd(), args.input), "utf8");
  } else {
    const url = `https://raw.githubusercontent.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/${args.commit}/src/Data/Gems.lua`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch Gems.lua (${response.status}): ${url}`);
    }
    luaSource = await response.text();
  }

  const catalog = parsePobGemsLua(luaSource, {
    gameVersion: args.gameVersion,
    accessedAt: args.accessedAt,
    upstreamCommit: args.commit,
  });

  await mkdir(path.dirname(outputPath), { recursive: true });
  const serialized = JSON.stringify(catalog);
  await writeFile(outputPath, serialized, "utf8");

  const activeCount = catalog.gems.filter((g) => g.category === "active").length;
  const supportCount = catalog.gems.filter((g) => g.category === "support").length;
  console.log(
    `[OK] Exported PoE2 ${args.gameVersion} skills catalog -> ${args.out} (${catalog.gems.length} gems: ${activeCount} active, ${supportCount} support, ${(Buffer.byteLength(serialized, "utf8") / 1024).toFixed(1)} KB)`
  );
}

main().catch((err: unknown) => {
  console.error("[FAIL] import-poe2-skills:", err instanceof Error ? err.message : err);
  process.exit(1);
});
