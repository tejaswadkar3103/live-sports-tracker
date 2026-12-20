import { getFixtures, getMatches, getPlayerProfile, getStandings, getTeamProfile, getTopScorers } from "./client";

export const basketball = {
  matches: () => getMatches("basketball"),
  fixtures: (date: string) => getFixtures("basketball", date),
  standings: (slug: string) => getStandings("basketball", slug),
  scorers: (slug: string) => getTopScorers("basketball", slug),
  team: (slug: string) => getTeamProfile("basketball", slug),
  player: (slug: string) => getPlayerProfile("basketball", slug),
};
