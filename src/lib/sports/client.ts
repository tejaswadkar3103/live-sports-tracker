import { z } from "zod";
import { getDemoMatches } from "./demo-data";
import type {
  Match,
  MatchStatus,
  PlayerProfile,
  ScorerRow,
  Sport,
  SportsResponse,
  StandingRow,
  TeamProfile,
} from "./types";
import { sports } from "./types";

const API_BASE_URL = process.env.SPORTS_API_BASE_URL ?? "https://sportscore.com";
const CACHE_TTL_MS = 60_000;
const REQUEST_TIMEOUT_MS = 8_000;
const MIN_REQUEST_GAP_MS = 100;
const MAX_CACHE_ENTRIES = 128;
const MAX_DAILY_REQUESTS = 9_000;

const matchSchema = z.object({
  home: z.string().min(1),
  away: z.string().min(1),
  home_logo: z.string().nullable().optional(),
  away_logo: z.string().nullable().optional(),
  home_score: z.union([z.string(), z.number()]).nullable().optional(),
  away_score: z.union([z.string(), z.number()]).nullable().optional(),
  status: z.string().optional(),
  status_text: z.string().optional(),
  live_minute: z.union([z.string(), z.number()]).nullable().optional(),
  time: z.string().optional(),
  competition: z.string().optional(),
  competition_slug: z.string().optional(),
  home_slug: z.string().optional(),
  away_slug: z.string().optional(),
  url: z.string().optional(),
});

const matchesResponseSchema = z.object({
  sport: z.enum(sports),
  matches: z.array(matchSchema),
  updated: z.string().optional(),
});

const standingRowSchema = z.object({
  pos: z.number(),
  team: z.string().min(1),
  team_slug: z.string().min(1),
  team_logo: z.string().optional(),
  p: z.number().optional(),
  w: z.number().optional(),
  d: z.number().optional(),
  l: z.number().optional(),
  gf: z.number().optional(),
  ga: z.number().optional(),
  gd: z.number().optional(),
  pts: z.number().optional(),
  win_pct: z.string().optional(),
});

const standingsSchema = z.object({
  sport: z.enum(sports),
  competition: z.string(),
  competition_slug: z.string(),
  tables: z.array(z.object({ rows: z.array(standingRowSchema) })),
});

const scorersSchema = z.object({
  sport: z.enum(sports),
  competition: z.string(),
  scorers: z.array(
    z.object({
      rank: z.number(),
      player: z.string(),
      player_slug: z.string(),
      player_logo: z.string().optional(),
      team: z.string(),
      goals: z.number(),
      assists: z.number().optional(),
    }),
  ),
});

const basketballLeadersSchema = z.object({
  sport: z.literal("basketball"),
  competition: z.string(),
  categories: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      leaders: z.array(z.object({
        rank: z.number(),
        player: z.string(),
        player_slug: z.string(),
        player_logo: z.string().optional(),
        team: z.string(),
        display: z.string().optional(),
        value: z.number(),
      })),
    }),
  ),
});

const teamResponseSchema = z.object({
  sport: z.enum(sports),
  team: z.object({
    name: z.string(),
    slug: z.string(),
    logo: z.string().optional(),
    country: z.string().optional(),
  }),
  matches: z.array(matchSchema).optional(),
});

const playerStatsSchema = z.record(
  z.string(),
  z.union([z.string(), z.number(), z.null()]),
);

const playerResponseSchema = z.object({
  sport: z.enum(sports),
  player: z.object({
    name: z.string(),
    slug: z.string(),
    logo: z.string().optional(),
    position: z.string().optional(),
    country: z.string().optional(),
    team: z.string().optional(),
  }),
  stats: playerStatsSchema.nullable().optional(),
  season_stats: playerStatsSchema.nullable().optional(),
});

const cache = new Map<string, { expiresAt: number; value: unknown }>();
const inFlight = new Map<string, Promise<unknown>>();
let lastRequestAt = 0;
let requestDay = new Date().toISOString().slice(0, 10);
let dailyRequestCount = 0;
let requestQueue: Promise<void> = Promise.resolve();

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function acquireRequestSlot() {
  const previous = requestQueue;
  let release = () => {};
  requestQueue = new Promise<void>((resolve) => { release = resolve; });
  await previous;

  try {
    const waitForSlot = MIN_REQUEST_GAP_MS - (Date.now() - lastRequestAt);
    if (waitForSlot > 0) await wait(waitForSlot);
    lastRequestAt = Date.now();
  } finally {
    release();
  }
}

async function providerFetch(url: URL) {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== requestDay) {
    requestDay = today;
    dailyRequestCount = 0;
  }
  if (dailyRequestCount >= MAX_DAILY_REQUESTS) {
    throw new Error("The local daily provider safety limit has been reached.");
  }
  dailyRequestCount += 1;
  return fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: "no-store",
  });
}

async function requestProvider(url: URL) {
  await acquireRequestSlot();
  let response = await providerFetch(url);

  if (response.status === 429) {
    const retryAfter = response.headers.get("retry-after");
    const retrySeconds = retryAfter && /^\d+(\.\d+)?$/.test(retryAfter)
      ? Number(retryAfter)
      : 1;
    if (retrySeconds > 0 && retrySeconds <= 2) {
      await wait(retrySeconds * 1000);
      await acquireRequestSlot();
      response = await providerFetch(url);
    }
  }

  if (!response.ok) {
    if (response.status === 429) throw new Error("SportScore rate limit reached (HTTP 429)");
    throw new Error(`SportScore returned HTTP ${response.status}`);
  }
  return response;
}

function statusFromProvider(status = ""): MatchStatus {
  const normalized = status.toLowerCase();
  if (["live", "in_progress", "in progress", "1h", "2h", "playing", "started"].includes(normalized)) return "live";
  if (["upcoming", "scheduled", "not_started", "not started", "notstarted", "ns"].includes(normalized)) return "upcoming";
  if (["finished", "ended", "completed", "ft", "after extra time", "after penalties"].includes(normalized)) return "finished";
  return "unknown";
}

function mapMatch(raw: z.infer<typeof matchSchema>, sport: Sport, index: number): Match {
  const homeSlug = raw.home_slug ?? raw.home.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const awaySlug = raw.away_slug ?? raw.away.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return {
    id: raw.url?.split("/").filter(Boolean).pop() ?? `${sport}-${homeSlug}-${awaySlug}-${index}`,
    sport,
    home: raw.home,
    away: raw.away,
    homeSlug,
    awaySlug,
    homeLogo: raw.home_logo ?? null,
    awayLogo: raw.away_logo ?? null,
    homeScore: raw.home_score == null ? null : String(raw.home_score),
    awayScore: raw.away_score == null ? null : String(raw.away_score),
    status: statusFromProvider(raw.status),
    statusText: raw.status_text ?? raw.status ?? "Status unavailable",
    liveMinute: raw.live_minute == null ? null : String(raw.live_minute),
    startsAt: raw.time ?? new Date().toISOString(),
    competition: raw.competition ?? "Competition unavailable",
    competitionSlug: raw.competition_slug ?? "",
    matchUrl: raw.url ?? null,
  };
}

async function fetchJson(url: URL): Promise<unknown> {
  const key = url.toString();
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const pending = inFlight.get(key);
  if (pending) return pending;

  const request = (async () => {
    const response = await requestProvider(url);

    const payload: unknown = await response.json();
    cache.set(key, { value: payload, expiresAt: Date.now() + CACHE_TTL_MS });
    if (cache.size > MAX_CACHE_ENTRIES) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey) cache.delete(oldestKey);
    }
    return payload;
  })();

  inFlight.set(key, request);
  try {
    return await request;
  } finally {
    inFlight.delete(key);
  }
}

function buildUrl(path: string, params: Record<string, string>) {
  const base = new URL(API_BASE_URL);
  const url = new URL(path, base);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  return url;
}

export async function getMatches(sport: Sport): Promise<SportsResponse> {
  try {
    const url = buildUrl("/api/widget/matches/", { sport, limit: "30" });
    const payload = matchesResponseSchema.parse(await fetchJson(url));
    if (payload.sport !== sport) throw new Error("SportScore response did not match the requested sport");

    return {
      sport,
      matches: payload.matches.map((match, index) => mapMatch(match, sport, index)),
      source: "sportscore",
      updatedAt: payload.updated ?? new Date().toISOString(),
      notice: null,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "The sports data provider is unavailable";
    console.warn(`[sports] ${sport} unavailable; using labeled demo data: ${message}`);
    return {
      sport,
      matches: getDemoMatches(sport),
      source: "demo",
      updatedAt: new Date().toISOString(),
      notice: "SportScore could not be reached. These fictional sample matches are for demonstration only.",
    };
  }
}

export async function getFixtures(sport: Sport, date: string): Promise<SportsResponse> {
  const parsedDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).safeParse(date);
  if (!parsedDate.success) throw new Error("Date must use YYYY-MM-DD format");

  try {
    const url = buildUrl("/api/v1/fixtures/", { sport, date, limit: "100" });
    const payload = matchesResponseSchema.extend({ date: z.string().optional() }).parse(await fetchJson(url));
    if (payload.sport !== sport) throw new Error("SportScore response did not match the requested sport");

    return {
      sport,
      matches: payload.matches.map((match, index) => mapMatch(match, sport, index)),
      source: "sportscore",
      updatedAt: new Date().toISOString(),
      notice: null,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "The fixtures provider is unavailable";
    console.warn(`[fixtures] ${sport} unavailable; using labeled demo data: ${message}`);
    return {
      sport,
      matches: getDemoMatches(sport).filter((match) =>
        new Date(match.startsAt).toISOString().startsWith(date),
      ),
      source: "demo",
      updatedAt: new Date().toISOString(),
      notice: "Fixtures could not be loaded from SportScore. Sample matches are fictional and not live results.",
    };
  }
}

export async function getStandings(sport: Sport, slug: string) {
  try {
    const url = buildUrl("/api/widget/standings/", { sport, slug });
    const payload = standingsSchema.parse(await fetchJson(url));
    if (payload.sport !== sport) throw new Error("SportScore response did not match the requested sport");

    return {
      sport,
      competition: payload.competition,
      rows: payload.tables.flatMap((table) =>
        table.rows.map((row): StandingRow => ({
          position: row.pos,
          team: row.team,
          teamSlug: row.team_slug,
          teamLogo: row.team_logo ?? null,
          played: row.p ?? null,
          wins: row.w ?? null,
          draws: row.d ?? null,
          losses: row.l ?? null,
          goalsFor: row.gf ?? null,
          goalsAgainst: row.ga ?? null,
          goalDifference: row.gd ?? null,
          points: sport === "basketball" ? null : row.pts ?? null,
          winPercentage: row.win_pct ?? null,
        })),
      ),
      source: "sportscore" as const,
      notice: null,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Standings are unavailable";
    console.warn(`[standings] ${sport}/${slug} unavailable; using labeled demo data: ${message}`);
    const sampleRows: Record<Sport, StandingRow[]> = {
      football: [
        { position: 1, team: "Northshore FC", teamSlug: "northshore-fc", teamLogo: null, played: 8, wins: 6, draws: 1, losses: 1, goalsFor: 18, goalsAgainst: 7, goalDifference: 11, points: 19, winPercentage: null },
        { position: 2, team: "Riverside Athletic", teamSlug: "riverside-athletic", teamLogo: null, played: 8, wins: 5, draws: 2, losses: 1, goalsFor: 15, goalsAgainst: 8, goalDifference: 7, points: 17, winPercentage: null },
        { position: 3, team: "Harbor City", teamSlug: "harbor-city", teamLogo: null, played: 8, wins: 3, draws: 1, losses: 4, goalsFor: 10, goalsAgainst: 12, goalDifference: -2, points: 10, winPercentage: null },
        { position: 4, team: "Summit Rovers", teamSlug: "summit-rovers", teamLogo: null, played: 8, wins: 1, draws: 2, losses: 5, goalsFor: 6, goalsAgainst: 14, goalDifference: -8, points: 5, winPercentage: null },
      ],
      cricket: [
        { position: 1, team: "Coastal XI", teamSlug: "coastal-xi", teamLogo: null, played: 8, wins: 6, draws: null, losses: 2, goalsFor: null, goalsAgainst: null, goalDifference: null, points: 12, winPercentage: null },
        { position: 2, team: "Highland XI", teamSlug: "highland-xi", teamLogo: null, played: 8, wins: 5, draws: null, losses: 3, goalsFor: null, goalsAgainst: null, goalDifference: null, points: 10, winPercentage: null },
        { position: 3, team: "Metro Strikers", teamSlug: "metro-strikers", teamLogo: null, played: 8, wins: 4, draws: null, losses: 4, goalsFor: null, goalsAgainst: null, goalDifference: null, points: 8, winPercentage: null },
      ],
      basketball: [
        { position: 1, team: "Metro Comets", teamSlug: "metro-comets", teamLogo: null, played: 10, wins: 8, draws: null, losses: 2, goalsFor: null, goalsAgainst: null, goalDifference: null, points: 16, winPercentage: null },
        { position: 2, team: "Canyon Peaks", teamSlug: "canyon-peaks", teamLogo: null, played: 10, wins: 6, draws: null, losses: 4, goalsFor: null, goalsAgainst: null, goalDifference: null, points: 12, winPercentage: null },
        { position: 3, team: "Westport Waves", teamSlug: "westport-waves", teamLogo: null, played: 10, wins: 4, draws: null, losses: 6, goalsFor: null, goalsAgainst: null, goalDifference: null, points: 8, winPercentage: null },
      ],
      tennis: [
        { position: 1, team: "A. Morgan", teamSlug: "a-morgan", teamLogo: null, played: 6, wins: 5, draws: null, losses: 1, goalsFor: null, goalsAgainst: null, goalDifference: null, points: null, winPercentage: null },
        { position: 2, team: "J. Rivera", teamSlug: "j-rivera", teamLogo: null, played: 6, wins: 4, draws: null, losses: 2, goalsFor: null, goalsAgainst: null, goalDifference: null, points: null, winPercentage: null },
        { position: 3, team: "M. Chen", teamSlug: "m-chen", teamLogo: null, played: 6, wins: 3, draws: null, losses: 3, goalsFor: null, goalsAgainst: null, goalDifference: null, points: null, winPercentage: null },
      ],
    };
    return {
      sport,
      competition: `Demo standings · ${slug.replace(/-/g, " ")}`,
      rows: sampleRows[sport],
      source: "demo" as const,
      notice: "No verified standings were returned. The table below is fictional sample data for layout demonstration.",
    };
  }
}

export async function getTopScorers(sport: Sport, slug: string) {
  try {
    if (sport === "basketball") {
      const url = buildUrl("/api/widget/leaders/", { sport, slug, limit: "10" });
      const payload = basketballLeadersSchema.parse(await fetchJson(url));
      const category = payload.categories.find((item) => item.key === "ppg");
      return {
        competition: payload.competition,
        rows: (category?.leaders ?? []).map((row): ScorerRow => ({
          rank: row.rank,
          player: row.player,
          playerSlug: row.player_slug,
          playerLogo: row.player_logo ?? null,
          team: row.team,
          value: row.display ?? String(row.value),
          statLabel: category?.label ?? "Points per game",
          assists: null,
        })),
        source: "sportscore" as const,
        notice: null,
      };
    }

    const url = buildUrl("/api/widget/topscorers/", { sport, slug, limit: "10", stat: "goals" });
    const payload = scorersSchema.parse(await fetchJson(url));
    if (payload.sport !== sport) throw new Error("SportScore response did not match the requested sport");

    return {
      competition: payload.competition,
      rows: payload.scorers.map((row): ScorerRow => ({
        rank: row.rank,
        player: row.player,
        playerSlug: row.player_slug,
        playerLogo: row.player_logo ?? null,
        team: row.team,
        value: String(row.goals),
        statLabel: "Goals",
        assists: row.assists ?? null,
      })),
      source: "sportscore" as const,
      notice: null,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Scorer data is unavailable";
    console.warn(`[scorers] ${sport}/${slug} unavailable: ${message}`);
    return {
      competition: `Demo scorers · ${slug.replace(/-/g, " ")}`,
      rows: [] as ScorerRow[],
      source: "demo" as const,
      notice: "Verified player statistics are not available for this competition. No sample player stats are shown.",
    };
  }
}

export async function getTeamProfile(sport: Sport, slug: string): Promise<TeamProfile> {
  try {
    const url = buildUrl("/api/widget/team/", { sport, slug, limit: "8" });
    const payload = teamResponseSchema.parse(await fetchJson(url));
    if (payload.sport !== sport) throw new Error("SportScore response did not match the requested sport");

    return {
      name: payload.team.name,
      slug: payload.team.slug,
      sport,
      logo: payload.team.logo ?? null,
      country: payload.team.country ?? null,
      matches: (payload.matches ?? []).map((match, index) => mapMatch(match, sport, index)),
      source: "sportscore",
      notice: null,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Team details are unavailable";
    console.warn(`[team] ${sport}/${slug} unavailable: ${message}`);
    const sample = getDemoMatches(sport).filter((match) =>
      [match.homeSlug, match.awaySlug].includes(slug),
    );
    return {
      name: slug.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" "),
      slug,
      sport,
      logo: null,
      country: null,
      matches: sample,
      source: "demo",
      notice: "This profile is a sample. Verified team details could not be loaded from SportScore.",
    };
  }
}

export async function getPlayerProfile(sport: Sport, slug: string): Promise<PlayerProfile> {
  try {
    const url = buildUrl("/api/widget/player/", { sport, slug });
    const payload = playerResponseSchema.parse(await fetchJson(url));
    if (payload.sport !== sport) throw new Error("SportScore response did not match the requested sport");

    return {
      name: payload.player.name,
      slug: payload.player.slug,
      sport,
      logo: payload.player.logo ?? null,
      team: payload.player.team ?? null,
      position: payload.player.position ?? null,
      country: payload.player.country ?? null,
      stats: payload.stats ?? payload.season_stats ?? {},
      source: "sportscore",
      notice: null,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Player details are unavailable";
    console.warn(`[player] ${sport}/${slug} unavailable: ${message}`);
    return {
      name: slug.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" "),
      slug,
      sport,
      logo: null,
      team: null,
      position: null,
      country: null,
      stats: {},
      source: "demo",
      notice: "No verified player profile or statistics could be loaded. Demo player stats are intentionally omitted.",
    };
  }
}
