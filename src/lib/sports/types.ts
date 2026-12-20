export const sports = ["football", "cricket", "basketball", "tennis"] as const;

export type Sport = (typeof sports)[number];
export type DataSource = "sportscore" | "demo";
export type MatchStatus = "live" | "upcoming" | "finished" | "unknown";

export type Match = {
  id: string;
  sport: Sport;
  home: string;
  away: string;
  homeSlug: string;
  awaySlug: string;
  homeLogo: string | null;
  awayLogo: string | null;
  homeScore: string | null;
  awayScore: string | null;
  status: MatchStatus;
  statusText: string;
  liveMinute: string | null;
  startsAt: string;
  competition: string;
  competitionSlug: string;
  matchUrl: string | null;
};

export type SportsResponse = {
  sport: Sport;
  matches: Match[];
  source: DataSource;
  updatedAt: string;
  notice: string | null;
};

export type FavoriteTeam = {
  id: string;
  sport: Sport;
  teamSlug: string;
  teamName: string;
  teamLogo: string | null;
  createdAt: string;
};

export type StandingRow = {
  position: number;
  team: string;
  teamSlug: string;
  teamLogo: string | null;
  played: number | null;
  wins: number | null;
  draws: number | null;
  losses: number | null;
  goalsFor: number | null;
  goalsAgainst: number | null;
  goalDifference: number | null;
  points: number | null;
  winPercentage: string | null;
};

export type ScorerRow = {
  rank: number;
  player: string;
  playerSlug: string;
  team: string;
  value: string;
  statLabel: string;
  assists: number | null;
  playerLogo: string | null;
};

export type TeamProfile = {
  name: string;
  slug: string;
  sport: Sport;
  logo: string | null;
  country: string | null;
  matches: Match[];
  source: DataSource;
  notice: string | null;
};

export type PlayerProfile = {
  name: string;
  slug: string;
  sport: Sport;
  logo: string | null;
  team: string | null;
  position: string | null;
  country: string | null;
  stats: Record<string, string | number | null>;
  source: DataSource;
  notice: string | null;
};

export function isSport(value: string): value is Sport {
  return sports.includes(value as Sport);
}

export function sportLabel(sport: Sport) {
  return sport.charAt(0).toUpperCase() + sport.slice(1);
}
