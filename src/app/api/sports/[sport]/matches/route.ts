import { NextResponse } from "next/server";
import { getMatches } from "@/lib/sports/client";
import { isSport } from "@/lib/sports/types";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ sport: string }> },
) {
  const { sport } = await context.params;
  if (!isSport(sport)) return NextResponse.json({ error: "Unsupported sport." }, { status: 404 });
  return NextResponse.json(await getMatches(sport));
}
