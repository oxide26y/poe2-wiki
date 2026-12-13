import { NextResponse } from "next/server";
import { getOrBuildSearchIndexPayload } from "@/services/search-index-builder";

export const dynamic = "force-static";

export async function GET(): Promise<NextResponse> {
  const payload = await getOrBuildSearchIndexPayload();
  return NextResponse.json(payload);
}
