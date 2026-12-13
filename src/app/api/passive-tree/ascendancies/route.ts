import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { validateAscendancyCatalog } from "@/domain/passive-tree";

export const dynamic = "force-static";

const OFFICIAL_ASCENDANCIES_PATH = path.join(
  process.cwd(),
  "data",
  "ascendancies",
  "poe2-1.0.0.json"
);

export async function GET(): Promise<NextResponse> {
  const rawText = await fs.readFile(OFFICIAL_ASCENDANCIES_PATH, "utf8");
  const parsedJson: unknown = JSON.parse(rawText);
  const validation = validateAscendancyCatalog(parsedJson);

  if (!validation.ok) {
    return NextResponse.json(
      { error: "Official ascendancy catalog failed schema validation." },
      { status: 500 }
    );
  }

  return NextResponse.json(validation.data);
}
