import type { Match, Sport } from "./types";

const demoMatchRows: Record<
  Sport,
  Array<{
    home: string;
    away: string;
    homeScore: string | null;
    awayScore: string | null;
    status: Match["status"];
    statusText: string;
    minutesFromNow: number;
    competition: string;
  }>
> = {
  football: [
    { home: "Northshore FC", away: "Riverside Athletic", homeScore: "2", awayScore: "1", status: "live", statusText: "62'", minutesFromNow: -62, competition: "Demo Premier Division" },
    { home: "Harbor City", away: "Summit Rovers", homeScore: null, awayScore: null, status: "upcoming", statusText: "Scheduled", minutesFromNow: 95, competition: "Demo Premier Division" },
    { home: "Pinewood United", away: "Eastvale Town", homeScore: "0", awayScore: "0", status: "finished", statusText: "Finished", minutesFromNow: -1320, competition: "Demo National Cup" },
  ],
  cricket: [
    { home: "Coastal XI", away: "Highland XI", homeScore: "148/4", awayScore: "126/7", status: "live", statusText: "14.2 overs", minutesFromNow: -145, competition: "Demo T20 Series" },
    { home: "Metro Strikers", away: "Valley Challengers", homeScore: null, awayScore: null, status: "upcoming", statusText: "Scheduled", minutesFromNow: 210, competition: "Demo T20 Series" },
    { home: "Lakeside CC", away: "Forest Rangers", homeScore: "172/8", awayScore: "169/9", status: "finished", statusText: "Finished", minutesFromNow: -1680, competition: "Demo One-Day Cup" },
  ],
  basketball: [
    { home: "Metro Comets", away: "Canyon Peaks", homeScore: "78", awayScore: "72", status: "live", statusText: "Q3 06:18", minutesFromNow: -96, competition: "Demo Basketball League" },
    { home: "Westport Waves", away: "Capital Towers", homeScore: null, awayScore: null, status: "upcoming", statusText: "Scheduled", minutesFromNow: 150, competition: "Demo Basketball League" },
    { home: "Redwood Foxes", away: "Silverlake Owls", homeScore: "91", awayScore: "86", status: "finished", statusText: "Finished", minutesFromNow: -1500, competition: "Demo Cup" },
  ],
  tennis: [
    { home: "A. Morgan", away: "J. Rivera", homeScore: "1", awayScore: "1", status: "live", statusText: "Set 3", minutesFromNow: -72, competition: "Demo Open · Court 1" },
    { home: "M. Chen", away: "S. Patel", homeScore: null, awayScore: null, status: "upcoming", statusText: "Scheduled", minutesFromNow: 120, competition: "Demo Open · Court 2" },
    { home: "R. Silva", away: "K. Novak", homeScore: "2", awayScore: "0", status: "finished", statusText: "Finished", minutesFromNow: -1440, competition: "Demo Open · Court 3" },
  ],
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getDemoMatches(sport: Sport): Match[] {
  const now = Date.now();

  return demoMatchRows[sport].map((row, index) => {
    const homeSlug = slugify(row.home);
    const awaySlug = slugify(row.away);
    const competitionSlug = slugify(row.competition);

    return {
      id: `demo-${sport}-${index + 1}`,
      sport,
      home: row.home,
      away: row.away,
      homeSlug,
      awaySlug,
      homeLogo: null,
      awayLogo: null,
      homeScore: row.homeScore,
      awayScore: row.awayScore,
      status: row.status,
      statusText: row.statusText,
      liveMinute: row.status === "live" ? row.statusText : null,
      startsAt: new Date(now + row.minutesFromNow * 60_000).toISOString(),
      competition: row.competition,
      competitionSlug,
      matchUrl: null,
    };
  });
}
