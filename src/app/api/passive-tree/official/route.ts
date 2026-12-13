import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { validatePassiveTreeGraph } from "@/domain/passive-tree";

export const dynamic = "force-static";

const OFFICIAL_TREE_PATH = path.join(process.cwd(), "data", "passive-tree", "poe2-1.0.0.json");

export async function GET(): Promise<NextResponse> {
  const rawText = await fs.readFile(OFFICIAL_TREE_PATH, "utf8");
  const parsedJson: unknown = JSON.parse(rawText);
  const validation = validatePassiveTreeGraph(parsedJson);

  if (!validation.ok) {
    return NextResponse.json(
      { error: "Official passive tree dataset failed schema validation." },
      { status: 500 }
    );
  }

  return NextResponse.json(validation.data);
}
