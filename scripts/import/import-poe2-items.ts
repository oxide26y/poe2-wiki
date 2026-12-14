import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import prettier from "prettier";
import { parsePobItemsData, type ItemSlot } from "../../src/domain/items";

const DEFAULT_COMMIT = "3d6df1a6600976d50131baa5698e606f31e51db5";

const EXCLUDED_BASE_FILES = new Set(["coin.lua", "incursionlimb.lua"]);

const BASE_LUA_FILES = [
  "amulet.lua",
  "axe.lua",
  "belt.lua",
  "body.lua",
  "boots.lua",
  "bow.lua",
  "claw.lua",
  "crossbow.lua",
  "dagger.lua",
  "fishing.lua",
  "flail.lua",
  "flask.lua",
  "focus.lua",
  "gloves.lua",
  "helmet.lua",
  "jewel.lua",
  "mace.lua",
  "quiver.lua",
  "ring.lua",
  "sceptre.lua",
  "shield.lua",
  "spear.lua",
  "staff.lua",
  "sword.lua",
  "talisman.lua",
  "traptool.lua",
  "wand.lua",
] as const;

const UNIQUE_LUA_FILES = [
  "amulet.lua",
  "belt.lua",
  "body.lua",
  "boots.lua",
  "bow.lua",
  "crossbow.lua",
  "flask.lua",
  "focus.lua",
  "gloves.lua",
  "helmet.lua",
  "jewel.lua",
  "mace.lua",
  "quiver.lua",
  "ring.lua",
  "sceptre.lua",
  "shield.lua",
  "spear.lua",
  "staff.lua",
  "talisman.lua",
  "wand.lua",
] as const;

interface CliArgs {
  basesDir?: string;
  uniquesDir?: string;
  out: string;
  gameVersion: string;
  commit: string;
  accessedAt: string;
}

function parseArgs(argv: string[]): CliArgs {
  let basesDir: string | undefined;
  let uniquesDir: string | undefined;
  let out = "data/items/poe2-1.0.0.json";
  let gameVersion = "1.0.0";
  let commit = DEFAULT_COMMIT;
  let accessedAt = new Date().toISOString().slice(0, 10);

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === "--bases-dir" && next) {
      basesDir = next;
      i++;
    } else if (arg === "--uniques-dir" && next) {
      uniquesDir = next;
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

  return { basesDir, uniquesDir, out, gameVersion, commit, accessedAt };
}

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch (${response.status}): ${url}`);
  }
  return response.text();
}

async function readLuaFilesFromDir(
  dirPath: string,
  exclude: ReadonlySet<string>
): Promise<string[]> {
  const resolvedDir = path.resolve(process.cwd(), dirPath);
  const entries = await readdir(resolvedDir, { withFileTypes: true });
  const fileNames = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".lua") && !exclude.has(entry.name))
    .map((entry) => entry.name)
    .sort();

  return Promise.all(fileNames.map((name) => readFile(path.join(resolvedDir, name), "utf8")));
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const outputPath = path.resolve(process.cwd(), args.out);

  const baseLuaSources = args.basesDir
    ? await readLuaFilesFromDir(args.basesDir, EXCLUDED_BASE_FILES)
    : await Promise.all(
        BASE_LUA_FILES.map((fileName) =>
          fetchText(
            `https://raw.githubusercontent.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/${args.commit}/src/Data/Bases/${fileName}`
          )
        )
      );

  const uniqueLuaSources = args.uniquesDir
    ? await readLuaFilesFromDir(args.uniquesDir, EXCLUDED_BASE_FILES)
    : await Promise.all(
        UNIQUE_LUA_FILES.map((fileName) =>
          fetchText(
            `https://raw.githubusercontent.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/${args.commit}/src/Data/Uniques/${fileName}`
          )
        )
      );

  const catalog = parsePobItemsData({
    baseLuaSources,
    uniqueLuaSources,
    gameVersion: args.gameVersion,
    accessedAt: args.accessedAt,
    upstreamCommit: args.commit,
  });

  await mkdir(path.dirname(outputPath), { recursive: true });
  const prettierConfig = await prettier.resolveConfig(outputPath);
  const serialized = await prettier.format(JSON.stringify(catalog, null, 2), {
    ...prettierConfig,
    filepath: outputPath,
    parser: "json",
  });
  await writeFile(outputPath, serialized, "utf8");

  const baseCount = catalog.items.filter((i) => i.rarity === "base").length;
  const uniqueCount = catalog.items.filter((i) => i.rarity === "unique").length;
  const slotCounts: Record<ItemSlot, number> = {
    weapon: 0,
    armour: 0,
    accessory: 0,
    flask: 0,
    jewel: 0,
  };
  for (const item of catalog.items) {
    slotCounts[item.slot] += 1;
  }

  console.log(
    `[OK] Exported PoE2 ${args.gameVersion} items catalog -> ${args.out} (${catalog.items.length} items: ${baseCount} base, ${uniqueCount} unique; weapon=${slotCounts.weapon}, armour=${slotCounts.armour}, accessory=${slotCounts.accessory}, flask=${slotCounts.flask}, jewel=${slotCounts.jewel}; ${(Buffer.byteLength(serialized, "utf8") / 1024).toFixed(1)} KB)`
  );
}

main().catch((err: unknown) => {
  console.error("[FAIL] import-poe2-items:", err instanceof Error ? err.message : err);
  process.exit(1);
});
