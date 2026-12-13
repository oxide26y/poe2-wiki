import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parsePobGemsLua, parsePobSkillEffectsLua } from "../../src/domain/skills";

const DEFAULT_COMMIT = "868135ae474ee4014a32e3bd6a4a1d7a6e1ad4e9";
const SKILL_LUA_FILES = [
  "act_str.lua",
  "act_dex.lua",
  "act_int.lua",
  "sup_str.lua",
  "sup_dex.lua",
  "sup_int.lua",
  "other.lua",
] as const;

interface CliArgs {
  input?: string;
  skillsDir?: string;
  out: string;
  gameVersion: string;
  commit: string;
  accessedAt: string;
}

function parseArgs(argv: string[]): CliArgs {
  let input: string | undefined;
  let skillsDir: string | undefined;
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
    } else if (arg === "--skills-dir" && next) {
      skillsDir = next;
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

  return { input, skillsDir, out, gameVersion, commit, accessedAt };
}

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch (${response.status}): ${url}`);
  }
  return response.text();
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const outputPath = path.resolve(process.cwd(), args.out);

  const luaSource = args.input
    ? await readFile(path.resolve(process.cwd(), args.input), "utf8")
    : await fetchText(
        `https://raw.githubusercontent.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/${args.commit}/src/Data/Gems.lua`
      );

  const effectSources: string[] = [];
  if (args.skillsDir) {
    const resolvedDir = path.resolve(process.cwd(), args.skillsDir);
    const entries = await readdir(resolvedDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile() && entry.name.endsWith(".lua")) {
        effectSources.push(await readFile(path.join(resolvedDir, entry.name), "utf8"));
      }
    }
  } else {
    for (const fileName of SKILL_LUA_FILES) {
      effectSources.push(
        await fetchText(
          `https://raw.githubusercontent.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/${args.commit}/src/Data/Skills/${fileName}`
        )
      );
    }
  }

  const skillEffects = parsePobSkillEffectsLua(effectSources);

  const catalog = parsePobGemsLua(luaSource, {
    gameVersion: args.gameVersion,
    accessedAt: args.accessedAt,
    upstreamCommit: args.commit,
    skillEffects,
  });

  await mkdir(path.dirname(outputPath), { recursive: true });
  const serialized = JSON.stringify(catalog);
  await writeFile(outputPath, serialized, "utf8");

  const activeCount = catalog.gems.filter((g) => g.category === "active").length;
  const supportCount = catalog.gems.filter((g) => g.category === "support").length;
  const withDescCount = catalog.gems.filter((g) => Boolean(g.description)).length;
  console.log(
    `[OK] Exported PoE2 ${args.gameVersion} skills catalog -> ${args.out} (${catalog.gems.length} gems: ${activeCount} active, ${supportCount} support, ${withDescCount} with descriptions, ${(Buffer.byteLength(serialized, "utf8") / 1024).toFixed(1)} KB)`
  );
}

main().catch((err: unknown) => {
  console.error("[FAIL] import-poe2-skills:", err instanceof Error ? err.message : err);
  process.exit(1);
});
