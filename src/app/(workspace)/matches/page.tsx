import type { Metadata } from "next";
import { MatchesExplorer } from "@/components/matches-explorer";

export const metadata: Metadata = { title: "Live scores" };

export default function MatchesPage() {
  return (
    <MatchesExplorer
      title="Live scores."
      description="Match action across four sports, updated from the provider when available. Sample data is always labeled."
    />
  );
}
