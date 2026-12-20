import type { Metadata } from "next";
import { PlayerLookup } from "@/components/player-lookup";

export const metadata: Metadata = { title: "Players" };

export default function PlayersPage() {
  return <PlayerLookup />;
}
