import { createHash } from "node:crypto";
import { compare, hash } from "bcryptjs";

function normalizedPassword(password: string) {
  return createHash("sha256")
    .update("live-sports-tracker-password-v1:")
    .update(password, "utf8")
    .digest("hex");
}

export function hashPassword(password: string) {
  return hash(normalizedPassword(password), 12);
}

export function verifyPassword(password: string, passwordHash: string) {
  return compare(normalizedPassword(password), passwordHash);
}
