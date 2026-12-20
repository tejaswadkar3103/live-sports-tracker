import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { profileSchema } from "@/lib/auth/validation";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to view your profile." }, { status: 401 });

  const profile = await db.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      preference: {
        select: {
          favoriteSport: true,
          refreshIntervalSeconds: true,
          theme: true,
        },
      },
      _count: { select: { favorites: true } },
    },
  });
  return NextResponse.json({ profile });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to update your profile." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Please submit valid JSON." }, { status: 400 });
  }

  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid profile details." }, { status: 400 });
  }

  const profile = await db.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      preference: {
        upsert: {
          create: {
            favoriteSport: parsed.data.favoriteSport,
            refreshIntervalSeconds: parsed.data.refreshIntervalSeconds,
          },
          update: {
            favoriteSport: parsed.data.favoriteSport,
            refreshIntervalSeconds: parsed.data.refreshIntervalSeconds,
          },
        },
      },
    },
    select: {
      id: true,
      name: true,
      email: true,
      preference: {
        select: {
          favoriteSport: true,
          refreshIntervalSeconds: true,
          theme: true,
        },
      },
    },
  });
  return NextResponse.json({ profile });
}
