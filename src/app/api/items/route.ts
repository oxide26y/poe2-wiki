import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { validateItemCatalog } from "@/domain/items";

export const dynamic = "force-static";

const OFFICIAL_ITEMS_PATH = path.join(process.cwd(), "data", "items", "poe2-1.0.0.json");

export async function GET(): Promise<NextResponse> {
  const rawText = await fs.readFile(OFFICIAL_ITEMS_PATH, "utf8");
  const parsedJson: unknown = JSON.parse(rawText);
  const validation = validateItemCatalog(parsedJson);

  if (!validation.ok) {
    return NextResponse.json(
      { error: "Official item catalog failed schema validation." },
      { status: 500 }
    );
  }

  return NextResponse.json(validation.data, {
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
