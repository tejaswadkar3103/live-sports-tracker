import type { Metadata } from "next";
import { LeaguesView } from "@/components/leagues-view";

export const metadata: Metadata = { title: "Leagues & standings" };

export default function LeaguesPage() {
  return <LeaguesView />;
}
