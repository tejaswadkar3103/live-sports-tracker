import { NextResponse } from "next/server";
import { getPlayerProfile } from "@/lib/sports/client";
import { isSport } from "@/lib/sports/types";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ sport: string }> },
) {
  const { sport } = await context.params;
  if (!isSport(sport)) return NextResponse.json({ error: "Unsupported sport." }, { status: 404 });
  const slug = new URL(request.url).searchParams.get("slug");
  if (!slug || !/^[a-z0-9-]{1,100}$/.test(slug)) {
    return NextResponse.json({ error: "A valid player slug is required." }, { status: 400 });
  }
  return NextResponse.json(await getPlayerProfile(sport, slug));
}
