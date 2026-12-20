import { createHash } from "node:crypto";

const WINDOW_MS = 15 * 60_000;
const MAX_ATTEMPTS = 8;
const attempts = new Map<string, { count: number; resetAt: number }>();

function keyFor(headers: Headers, email: string) {
  const forwardedFor = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const clientIp = forwardedFor || headers.get("x-real-ip") || "local";
  return createHash("sha256")
    .update(`${clientIp}:${email.toLowerCase()}`)
    .digest("hex");
}

export function checkAuthRateLimit(headers: Headers, email: string) {
  const key = keyFor(headers, email);
  const now = Date.now();
  let record = attempts.get(key);

  if (!record || record.resetAt <= now) {
    record = { count: 0, resetAt: now + WINDOW_MS };
    attempts.set(key, record);
  }

  if (attempts.size > 2_000) {
    for (const [attemptKey, value] of attempts) {
      if (value.resetAt <= now) attempts.delete(attemptKey);
    }
    while (attempts.size > 2_000) {
      const oldest = attempts.keys().next().value;
      if (!oldest) break;
      attempts.delete(oldest);
    }
  }

  if (record.count >= MAX_ATTEMPTS) {
    return { allowed: false, retryAfter: Math.ceil((record.resetAt - now) / 1000), key };
  }

  record.count += 1;
  return { allowed: true, retryAfter: 0, key };
}

export function clearAuthRateLimit(key: string) {
  attempts.delete(key);
}
