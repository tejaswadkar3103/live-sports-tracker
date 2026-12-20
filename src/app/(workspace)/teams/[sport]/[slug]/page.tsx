import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, MapPin, Trophy } from "lucide-react";
import { notFound } from "next/navigation";
import { FavoriteButton } from "@/components/favorite-button";
import { MatchCard } from "@/components/match-card";
import { DataSourceBadge } from "@/components/data-source-badge";
import { TeamMark } from "@/components/team-mark";
import { getTeamProfile } from "@/lib/sports/client";
import { isSport } from "@/lib/sports/types";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ sport: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sport, slug } = await params;
  return { title: `${slug.replace(/-/g, " ")} · ${sport}` };
}

export default async function TeamProfilePage({ params }: Props) {
  const { sport: sportParam, slug } = await params;
  if (!isSport(sportParam) || !/^[a-z0-9-]{1,100}$/.test(slug)) notFound();

  const profile = await getTeamProfile(sportParam, slug);
  const finished = profile.matches.filter((match) => match.status === "finished").slice(0, 3);
  const upcoming = profile.matches.filter((match) => match.status !== "finished").slice(0, 3);

  return (
    <div className="space-y-7">
      <Link href="/teams" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-white"><ArrowLeft size={14} /> All teams</Link>
      <section className="rounded-3xl border border-white/[0.07] bg-[linear-gradient(115deg,#101a21,#0e1520_65%,#121421)] p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <TeamMark name={profile.name} logo={profile.logo} className="size-16 rounded-2xl border-white/[0.08] bg-white/[0.04] text-lg text-slate-200" />
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2"><DataSourceBadge source={profile.source} /><span className="text-[10px] uppercase tracking-[0.12em] text-slate-600">{sportParam}</span></div>
            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white">{profile.name}</h1>
            <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
              {profile.country && <span className="inline-flex items-center gap-1"><MapPin size={12} />{profile.country}</span>}
              <span className="inline-flex items-center gap-1"><Trophy size={12} />Team profile</span>
            </div>
          </div>
          <FavoriteButton sport={sportParam} teamSlug={profile.slug} teamName={profile.name} teamLogo={profile.logo} />
        </div>
        {profile.notice && <p className="mt-5 border-t border-white/[0.06] pt-4 text-xs leading-5 text-amber-100/70">{profile.notice}</p>}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between"><div><h2 className="text-base font-semibold text-white">Recent matches</h2><p className="mt-1 text-[11px] text-slate-500">Provider match history, when available.</p></div></div>
        {finished.length ? <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{finished.map((match) => <MatchCard key={match.id} match={match} compact demo={profile.source === "demo"} />)}</div> : <p className="rounded-xl border border-dashed border-white/[0.08] p-5 text-xs text-slate-500">No verified recent matches are available for this team.</p>}
      </section>
      <section className="space-y-4">
        <div><h2 className="text-base font-semibold text-white">Upcoming & in progress</h2><p className="mt-1 text-[11px] text-slate-500">Fixtures supplied by SportScore.</p></div>
        {upcoming.length ? <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{upcoming.map((match) => <MatchCard key={match.id} match={match} compact demo={profile.source === "demo"} />)}</div> : <p className="rounded-xl border border-dashed border-white/[0.08] p-5 text-xs text-slate-500">No upcoming fixtures are currently available.</p>}
      </section>
    </div>
  );
}
