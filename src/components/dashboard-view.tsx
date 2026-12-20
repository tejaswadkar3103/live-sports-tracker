"use client";

import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CircleHelp,
  Radio,
  Search,
  Star,
  Trophy,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSportsData } from "@/hooks/use-sports-data";
import { isSport, type FavoriteTeam, type Sport } from "@/lib/sports/types";
import { MatchCard } from "./match-card";
import { DataSourceBadge } from "./data-source-badge";
import { SportSelector } from "./sport-selector";
import { TeamMark } from "./team-mark";

function StatTile({
  label,
  value,
  note,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: string;
  note: string;
  icon: typeof Radio;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#0e1520] p-4 sm:p-5">
      <div className="flex items-start justify-between">
        <span className="text-[11px] font-medium text-slate-500">{label}</span>
        <span className={`grid size-8 place-items-center rounded-lg ${accent ? "bg-lime-300/[0.1] text-lime-200" : "bg-white/[0.04] text-slate-400"}`}><Icon size={15} /></span>
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight text-white">{value}</div>
      <div className="mt-1 text-[10px] text-slate-600">{note}</div>
    </div>
  );
}

export function DashboardView() {
  const [sport, setSport] = useState<Sport>("football");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<FavoriteTeam[]>([]);
  const { data, loading, error, refresh } = useSportsData(sport, { poll: true });

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((response) => response.json() as Promise<{ user?: { preference?: { favoriteSport?: string } } | null }>)
      .then(async ({ user }) => {
        if (!user || !active) return;
        const response = await fetch("/api/favorites");
        if (!response.ok) return;
        const favoriteData = await response.json() as { favorites: FavoriteTeam[] };
        if (active) setFavorites(favoriteData.favorites);
        const favoriteSport = user.preference?.favoriteSport;
        if (active && favoriteSport && isSport(favoriteSport)) setSport(favoriteSport);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const matches = useMemo(() => data?.matches ?? [], [data]);
  const live = matches.filter((match) => match.status === "live");
  const upcoming = matches.filter((match) => match.status === "upcoming");
  const recent = matches.filter((match) => match.status === "finished");
  const searchResults = useMemo(() => matches.filter((match) => `${match.home} ${match.away} ${match.competition}`.toLowerCase().includes(query.toLowerCase())), [matches, query]);
  const displayedMatches = data?.source === "demo"
    ? searchResults.slice(0, 4)
    : searchResults.filter((match) => match.status === "live").slice(0, 4);
  const competitions = Array.from(new Set(matches.map((match) => match.competition))).slice(0, 4);

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-lime-300">
            <span className="size-1.5 rounded-full bg-lime-300" />
            Matchday overview
          </div>
          <h1 className="text-3xl font-semibold tracking-[-0.045em] text-white sm:text-[40px]">Your game, at a glance.</h1>
          <p className="mt-2 text-sm text-slate-400">Your Sports. Your Teams. Live Updates.</p>
        </div>
        <label className="flex h-11 w-full items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0e1520] px-3.5 text-slate-500 sm:max-w-[320px]">
          <Search size={16} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a team or competition..." className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600" />
          <kbd className="hidden rounded border border-white/10 px-1.5 py-0.5 text-[9px] text-slate-600 sm:inline">/</kbd>
        </label>
      </header>

      <section className="relative overflow-hidden rounded-3xl border border-lime-200/10 bg-[linear-gradient(112deg,#111d23_0%,#101722_50%,#111522_100%)] p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-20 size-72 rounded-full bg-lime-300/[0.06] blur-3xl" />
        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-lime-200">
              <Radio size={13} /> The match centre
            </div>
            <h2 className="text-xl font-semibold text-white sm:text-2xl">Follow what matters to you.</h2>
            <p className="mt-1.5 max-w-xl text-xs leading-5 text-slate-400">Scores refresh automatically while you’re here. Switch sports to see the latest fixtures and match status.</p>
          </div>
          <SportSelector value={sport} onChange={setSport} />
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label={data?.source === "demo" ? "Sample activity" : "Live right now"} value={loading ? "—" : String(live.length).padStart(2, "0")} note={data?.source === "demo" ? "Fictional demo match states" : `${sport} matches in progress`} icon={Radio} accent />
        <StatTile label="Coming up" value={loading ? "—" : String(upcoming.length).padStart(2, "0")} note="Scheduled fixtures" icon={CalendarDays} />
        <StatTile label="Recent results" value={loading ? "—" : String(recent.length).padStart(2, "0")} note="Completed matches" icon={Trophy} />
        <StatTile label="Your teams" value={String(favorites.length).padStart(2, "0")} note="Saved to your account" icon={UsersRound} />
      </section>

      <section className="grid gap-7 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-semibold text-white">{data?.source === "demo" ? "Sample matches" : "Live matches"}</h2>
              <span className={`rounded-md px-2 py-1 text-[10px] font-bold ${data?.source === "demo" ? "bg-amber-200/[0.08] text-amber-200" : "bg-rose-400/10 text-rose-300"}`}>{data?.source === "demo" ? "DEMO · NOT LIVE" : `${live.length} LIVE`}</span>
              {data && <DataSourceBadge source={data.source} updatedAt={data.updatedAt} />}
            </div>
            <Link href="/matches" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-lime-200">All matches <ArrowRight size={14} /></Link>
          </div>
          {data?.notice && <div className="rounded-xl border border-amber-300/15 bg-amber-200/[0.04] p-3 text-xs leading-5 text-amber-100/80">{data.notice}</div>}
          {error && <div role="alert" className="flex items-center justify-between rounded-xl border border-rose-400/20 bg-rose-400/[0.05] p-3 text-xs text-rose-200">{error}<button onClick={refresh} className="underline">Retry</button></div>}
          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2">{[1, 2].map((item) => <div key={item} className="h-52 animate-pulse rounded-2xl bg-white/[0.025]" />)}</div>
          ) : displayedMatches.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {displayedMatches.map((match) => <MatchCard key={match.id} match={match} compact demo={data?.source === "demo"} />)}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">
              <CircleHelp className="mx-auto mb-2 text-slate-600" size={20} />
              <p className="text-xs text-slate-400">{query ? "No matches found for this search." : "No live matches are currently available for this sport."}</p>
            </div>
          )}
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-white/[0.07] bg-[#0e1520] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Your teams</h2>
              <Link href="/my-teams" aria-label="Manage your teams" className="text-slate-500 hover:text-lime-200"><ArrowUpRight size={16} /></Link>
            </div>
            {favorites.length ? (
              <div className="space-y-3">
                {favorites.slice(0, 4).map((team) => (
                  <Link key={team.id} href={`/teams/${team.sport}/${team.teamSlug}`} className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-white/[0.035]">
                    <TeamMark name={team.teamName} logo={team.teamLogo} className="size-8 rounded-lg text-[9px]" />
                    <span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-200">{team.teamName}</span>
                    <span className="text-[9px] uppercase text-slate-600">{team.sport.slice(0, 3)}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-white/[0.08] px-4 py-6 text-center">
                <Star size={18} className="mx-auto mb-2 text-slate-600" />
                <p className="text-xs font-medium text-slate-300">Make it yours</p>
                <p className="mt-1 text-[10px] leading-4 text-slate-500">Save teams for a personalized matchday.</p>
                <Link href="/teams" className="mt-3 inline-block text-[10px] font-bold text-lime-200">Explore teams <ArrowRight size={11} className="ml-1 inline" /></Link>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#0e1520] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Competitions</h2>
              <Link href="/leagues" className="text-[10px] font-semibold text-slate-500 hover:text-lime-200">Explore</Link>
            </div>
            {competitions.length ? (
              <div className="space-y-2.5">
                {competitions.map((name, index) => (
                  <div key={name} className="flex items-center gap-3">
                    <span className="grid size-7 place-items-center rounded-lg bg-white/[0.04] text-[10px] font-bold text-slate-500">{String(index + 1).padStart(2, "0")}</span>
                    <span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-300">{name}</span>
                    <ArrowUpRight size={13} className="text-slate-600" />
                  </div>
                ))}
              </div>
            ) : <p className="text-xs text-slate-500">Competition details appear when data is available.</p>}
          </div>
        </aside>
      </section>

      <section className="grid gap-7 xl:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-center justify-between"><div><h2 className="text-sm font-semibold text-white">Coming up</h2><p className="mt-1 text-[10px] text-slate-600">Next scheduled fixtures</p></div><Link href="/fixtures" className="text-[10px] font-semibold text-slate-500 hover:text-lime-200">Full calendar →</Link></div>
          {upcoming.length ? <div className="grid gap-3 sm:grid-cols-2">{upcoming.slice(0, 2).map((match) => <MatchCard key={match.id} match={match} compact demo={data?.source === "demo"} />)}</div> : <div className="rounded-xl border border-dashed border-white/[0.08] p-5 text-xs text-slate-500">No upcoming fixtures are currently available.</div>}
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between"><div><h2 className="text-sm font-semibold text-white">Recent results</h2><p className="mt-1 text-[10px] text-slate-600">Latest completed matches</p></div><Link href="/fixtures" className="text-[10px] font-semibold text-slate-500 hover:text-lime-200">All results →</Link></div>
          {recent.length ? <div className="grid gap-3 sm:grid-cols-2">{recent.slice(0, 2).map((match) => <MatchCard key={match.id} match={match} compact demo={data?.source === "demo"} />)}</div> : <div className="rounded-xl border border-dashed border-white/[0.08] p-5 text-xs text-slate-500">No recent results are currently available.</div>}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Link href="/fixtures" className="group flex items-center justify-between rounded-2xl border border-white/[0.07] bg-[#0e1520] p-5 transition hover:border-white/[0.14]">
          <div className="flex items-center gap-4">
            <span className="grid size-10 place-items-center rounded-xl bg-sky-300/[0.09] text-sky-200"><CalendarDays size={18} /></span>
            <div><h3 className="text-sm font-semibold text-white">Fixture calendar</h3><p className="mt-1 text-[11px] text-slate-500">Browse upcoming games and past results</p></div>
          </div>
          <ArrowRight size={16} className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-white" />
        </Link>
        <Link href="/leagues" className="group flex items-center justify-between rounded-2xl border border-white/[0.07] bg-[#0e1520] p-5 transition hover:border-white/[0.14]">
          <div className="flex items-center gap-4">
            <span className="grid size-10 place-items-center rounded-xl bg-violet-300/[0.09] text-violet-200"><Trophy size={18} /></span>
            <div><h3 className="text-sm font-semibold text-white">League tables</h3><p className="mt-1 text-[11px] text-slate-500">Track standings and available statistics</p></div>
          </div>
          <ArrowRight size={16} className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-white" />
        </Link>
      </section>
    </div>
  );
}
