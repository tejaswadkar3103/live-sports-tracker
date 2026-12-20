import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth/session";
import { checkAuthRateLimit, clearAuthRateLimit } from "@/lib/auth/rate-limit";
import { registerSchema } from "@/lib/auth/validation";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Please submit valid JSON." }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid registration details." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const rateLimit = checkAuthRateLimit(request.headers, email);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many account attempts. Try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfter) } },
    );
  }

  const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
  }

  const passwordHash = await hashPassword(parsed.data.password);
  let user;
  try {
    user = await db.user.create({
      data: {
        name: parsed.data.name,
        email,
        passwordHash,
        preference: { create: { favoriteSport: "football" } },
      },
      select: { id: true, name: true, email: true },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
    }
    throw error;
  }

  clearAuthRateLimit(rateLimit.key);
  await createSession(user.id);
  return NextResponse.json({ user }, { status: 201 });
}
