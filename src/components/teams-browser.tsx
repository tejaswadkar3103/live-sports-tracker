"use client";

import { Search, UsersRound } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useSportsData } from "@/hooks/use-sports-data";
import type { Sport } from "@/lib/sports/types";
import { DataSourceBadge } from "./data-source-badge";
import { FavoriteButton } from "./favorite-button";
import { SportSelector } from "./sport-selector";
import { TeamMark } from "./team-mark";

export function TeamsBrowser() {
  const [sport, setSport] = useState<Sport>("football");
  const [query, setQuery] = useState("");
  const { data, loading } = useSportsData(sport);
  const teams = useMemo(() => {
    const found = new Map<string, { name: string; slug: string; logo: string | null }>();
    for (const match of data?.matches ?? []) {
      found.set(match.homeSlug, { name: match.home, slug: match.homeSlug, logo: match.homeLogo });
      found.set(match.awaySlug, { name: match.away, slug: match.awaySlug, logo: match.awayLogo });
    }
    return Array.from(found.values()).filter((team) => team.name.toLowerCase().includes(query.toLowerCase()));
  }, [data, query]);

  return (
    <div className="space-y-7">
      <header>
        <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-lime-300">Explore / teams</div>
        <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-[38px]">Find your side.</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">Explore teams appearing in current provider fixtures, open their profile, and save favourites to your local account.</p>
      </header>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SportSelector value={sport} onChange={setSport} />
        <label className="flex h-10 w-full items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0e1520] px-3 text-slate-500 sm:max-w-xs">
          <Search size={14} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search teams" className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600" />
        </label>
      </div>
      {data && <DataSourceBadge source={data.source} updatedAt={data.updatedAt} />}
      {data?.notice && <p className="rounded-xl border border-amber-300/15 bg-amber-200/[0.04] p-3 text-xs leading-5 text-amber-100/80">{data.notice}</p>}
      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((item) => <div key={item} className="h-36 animate-pulse rounded-2xl bg-white/[0.025]" />)}</div>
      ) : teams.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {teams.map((team) => (
            <article key={team.slug} className="rounded-2xl border border-white/[0.07] bg-[#0e1520] p-4 transition hover:border-white/[0.13]">
              <div className="flex items-start gap-3">
                <TeamMark name={team.name} logo={team.logo} className="size-11 rounded-xl bg-white/[0.035] text-xs" />
                <div className="min-w-0 flex-1">
                  <Link href={`/teams/${sport}/${team.slug}`} className="block truncate text-sm font-semibold text-slate-100 hover:text-lime-200">{team.name}</Link>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.08em] text-slate-600">{sport}</p>
                </div>
                <UsersRound size={15} className="text-slate-600" />
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                <Link href={`/teams/${sport}/${team.slug}`} className="text-[10px] font-semibold text-slate-500 hover:text-slate-200">Team profile <span aria-hidden>→</span></Link>
                <FavoriteButton sport={sport} teamSlug={team.slug} teamName={team.name} teamLogo={team.logo} />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/10 px-6 py-16 text-center">
          <UsersRound className="mx-auto mb-3 text-slate-600" size={22} />
          <h2 className="text-sm font-semibold text-slate-200">No teams to display</h2>
          <p className="mt-2 text-xs text-slate-500">The selected sport or search has no available match data.</p>
        </div>
      )}
    </div>
  );
}
