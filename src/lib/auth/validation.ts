import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export const favoriteSchema = z.object({
  sport: z.enum(["football", "cricket", "basketball", "tennis"]),
  teamSlug: z.string().trim().min(1).max(100).regex(/^[a-z0-9-]+$/),
  teamName: z.string().trim().min(1).max(100),
  teamLogo: z.string().url().max(500).nullable().optional(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(60),
  favoriteSport: z.enum(["football", "cricket", "basketball", "tennis"]),
  refreshIntervalSeconds: z.number().int().min(30).max(300),
});
