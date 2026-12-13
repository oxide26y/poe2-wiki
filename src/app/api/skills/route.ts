import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { validateSkillCatalog } from "@/domain/skills";

export const dynamic = "force-static";

const OFFICIAL_SKILLS_PATH = path.join(process.cwd(), "data", "skills", "poe2-1.0.0.json");

export async function GET(): Promise<NextResponse> {
  const rawText = await fs.readFile(OFFICIAL_SKILLS_PATH, "utf8");
  const parsedJson: unknown = JSON.parse(rawText);
  const validation = validateSkillCatalog(parsedJson);

  if (!validation.ok) {
    return NextResponse.json(
      { error: "Official skill catalog failed schema validation." },
      { status: 500 }
    );
  }

  return NextResponse.json(validation.data, {
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
