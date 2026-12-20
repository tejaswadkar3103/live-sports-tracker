import { getFixtures, getMatches, getPlayerProfile, getStandings, getTeamProfile, getTopScorers } from "./client";

export const football = {
  matches: () => getMatches("football"),
  fixtures: (date: string) => getFixtures("football", date),
  standings: (slug: string) => getStandings("football", slug),
  scorers: (slug: string) => getTopScorers("football", slug),
  team: (slug: string) => getTeamProfile("football", slug),
  player: (slug: string) => getPlayerProfile("football", slug),
};
