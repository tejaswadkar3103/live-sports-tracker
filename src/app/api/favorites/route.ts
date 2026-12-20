import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { favoriteSchema } from "@/lib/auth/validation";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to view your saved teams." }, { status: 401 });

  const favorites = await db.favoriteTeam.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ favorites });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to save teams." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Please submit valid JSON." }, { status: 400 });
  }

  const parsed = favoriteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid team details." }, { status: 400 });
  }

  const favorite = await db.favoriteTeam.upsert({
    where: {
      userId_sport_teamSlug: {
        userId: user.id,
        sport: parsed.data.sport,
        teamSlug: parsed.data.teamSlug,
      },
    },
    create: {
      userId: user.id,
      ...parsed.data,
      teamLogo: parsed.data.teamLogo ?? null,
    },
    update: { teamName: parsed.data.teamName, teamLogo: parsed.data.teamLogo ?? null },
  });
  return NextResponse.json({ favorite }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to remove saved teams." }, { status: 401 });

  const id = new URL(request.url).searchParams.get("id");
  if (!id || id.length > 40) return NextResponse.json({ error: "A valid team id is required." }, { status: 400 });

  const result = await db.favoriteTeam.deleteMany({ where: { id, userId: user.id } });
  if (result.count === 0) return NextResponse.json({ error: "That saved team was not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
