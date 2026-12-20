import type { Metadata } from "next";
import { MatchesExplorer } from "@/components/matches-explorer";

export const metadata: Metadata = { title: "Fixtures & results" };

export default function FixturesPage() {
  return (
    <MatchesExplorer
      title="Fixtures & results."
      description="Browse a date-specific fixture list, search teams, and filter by competition or match status."
      fixtures
    />
  );
}
