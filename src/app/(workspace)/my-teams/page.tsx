import type { Metadata } from "next";
import { MyTeamsView } from "@/components/my-teams-view";

export const metadata: Metadata = { title: "My teams" };

export default function MyTeamsPage() {
  return <MyTeamsView />;
}
