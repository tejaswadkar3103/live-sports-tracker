import { getFixtures, getMatches, getPlayerProfile, getStandings, getTeamProfile, getTopScorers } from "./client";

export const cricket = {
  matches: () => getMatches("cricket"),
  fixtures: (date: string) => getFixtures("cricket", date),
  standings: (slug: string) => getStandings("cricket", slug),
  scorers: (slug: string) => getTopScorers("cricket", slug),
  team: (slug: string) => getTeamProfile("cricket", slug),
  player: (slug: string) => getPlayerProfile("cricket", slug),
};
