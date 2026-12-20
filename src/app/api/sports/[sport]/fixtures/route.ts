import { NextResponse } from "next/server";
import { getFixtures } from "@/lib/sports/client";
import { isSport } from "@/lib/sports/types";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ sport: string }> },
) {
  const { sport } = await context.params;
  if (!isSport(sport)) return NextResponse.json({ error: "Unsupported sport." }, { status: 404 });
  const date = new URL(request.url).searchParams.get("date") ?? new Date().toISOString().slice(0, 10);
  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    return NextResponse.json({ error: "Use a date in YYYY-MM-DD format." }, { status: 400 });
  }
  return NextResponse.json(await getFixtures(sport, date));
}
