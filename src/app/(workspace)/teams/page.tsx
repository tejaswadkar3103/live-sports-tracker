import type { Metadata } from "next";
import { TeamsBrowser } from "@/components/teams-browser";

export const metadata: Metadata = { title: "Teams" };

export default function TeamsPage() {
  return <TeamsBrowser />;
}
