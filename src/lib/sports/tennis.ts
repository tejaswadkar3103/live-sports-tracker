import { getFixtures, getMatches, getPlayerProfile, getStandings, getTeamProfile, getTopScorers } from "./client";

export const tennis = {
  matches: () => getMatches("tennis"),
  fixtures: (date: string) => getFixtures("tennis", date),
  standings: (slug: string) => getStandings("tennis", slug),
  scorers: (slug: string) => getTopScorers("tennis", slug),
  team: (slug: string) => getTeamProfile("tennis", slug),
  player: (slug: string) => getPlayerProfile("tennis", slug),
};
