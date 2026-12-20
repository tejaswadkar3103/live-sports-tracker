"use client";

import { AlertCircle, CalendarDays, RefreshCw, Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { useSportsData } from "@/hooks/use-sports-data";
import type { MatchStatus, Sport } from "@/lib/sports/types";
import { MatchCard } from "./match-card";
import { DataSourceBadge } from "./data-source-badge";
import { SportSelector } from "./sport-selector";

const filters: Array<{ value: MatchStatus | "all"; label: string }> = [
  { value: "all", label: "All matches" },
  { value: "live", label: "Live now" },
  { value: "upcoming", label: "Upcoming" },
  { value: "finished", label: "Results" },
];

export function MatchesExplorer({
  title,
  description,
  initialSport = "football",
  fixtures = false,
}: {
  title: string;
  description: string;
  initialSport?: Sport;
  fixtures?: boolean;
}) {
  const [sport, setSport] = useState<Sport>(initialSport);
  const [status, setStatus] = useState<MatchStatus | "all">(fixtures ? "all" : "live");
  const [query, setQuery] = useState("");
  const [competition, setCompetition] = useState("all");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const { data, loading, refreshing, error, refresh } = useSportsData(sport, {
    date: fixtures ? date : undefined,
    poll: !fixtures,
  });

  const competitions = useMemo(
    () => Array.from(new Set(data?.matches.map((match) => match.competition) ?? [])),
    [data],
  );
  const filtered = useMemo(() => {
    const matches = data?.matches ?? [];
    return matches.filter((match) => {
      const text = `${match.home} ${match.away} ${match.competition}`.toLowerCase();
      const matchesQuery = text.includes(query.toLowerCase());
      const matchesStatus = status === "all" || match.status === status;
      const matchesCompetition = competition === "all" || match.competition === competition;
      return matchesQuery && matchesStatus && matchesCompetition;
    });
  }, [competition, data, query, status]);

  return (
    <div className="space-y-7">
      <header className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-lime-300">
            <span className="size-1.5 rounded-full bg-lime-300" />
            {fixtures ? "Match centre / calendar" : "Match centre / live"}
          </div>
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-[38px]">{title}</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">{description}</p>
        </div>
        <button
          onClick={refresh}
          disabled={loading || refreshing}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-white/10 bg-white/[0.03] px-4 text-xs font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/[0.06] disabled:opacity-50 md:self-auto"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing" : "Refresh"}
        </button>
      </header>

      <SportSelector value={sport} onChange={(value) => { setSport(value); setCompetition("all"); }} />

      <section className="rounded-2xl border border-white/[0.07] bg-[#0b111b] p-4 sm:p-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex gap-1 overflow-x-auto">
            {filters.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setStatus(filter.value)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  status === filter.value ? "bg-white/[0.09] text-white" : "text-slate-500 hover:bg-white/[0.04] hover:text-slate-200"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            {fixtures && (
              <label className="flex h-10 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0e1520] px-3 text-slate-500">
                <CalendarDays size={14} />
                <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="bg-transparent text-xs text-slate-200 outline-none [color-scheme:dark]" aria-label="Filter fixtures by date" />
              </label>
            )}
            <label className="flex h-10 min-w-48 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0e1520] px-3 text-slate-500 focus-within:border-lime-300/40">
              <Search size={14} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search teams or leagues" className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600" />
            </label>
            <label className="flex h-10 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0e1520] px-3 text-slate-500">
              <SlidersHorizontal size={13} />
              <select value={competition} onChange={(event) => setCompetition(event.target.value)} className="max-w-40 bg-transparent text-xs text-slate-200 outline-none">
                <option value="all" className="bg-[#0e1520]">All competitions</option>
                {competitions.map((name) => <option key={name} value={name} className="bg-[#0e1520]">{name}</option>)}
              </select>
            </label>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-white">{fixtures ? "Match schedule" : "Matches"} <span className="ml-1 font-normal text-slate-500">({filtered.length})</span></h2>
          {data && <DataSourceBadge source={data.source} updatedAt={data.updatedAt} />}
        </div>
        {fixtures && <p className="text-xs text-slate-600">Times shown in your local timezone</p>}
      </div>

      {data?.notice && <div className="flex items-start gap-2 rounded-xl border border-amber-300/15 bg-amber-200/[0.04] p-3 text-xs leading-5 text-amber-100/80"><AlertCircle size={15} className="mt-0.5 shrink-0 text-amber-300" />{data.notice}</div>}
      {error && <div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] p-4 text-sm text-rose-200">{error} <button onClick={refresh} className="ml-2 underline">Try again</button></div>}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((item) => <div key={item} className="h-52 animate-pulse rounded-2xl border border-white/[0.05] bg-white/[0.025]" />)}
        </div>
      ) : filtered.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((match) => <MatchCard key={match.id} match={match} demo={data?.source === "demo"} />)}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-16 text-center">
          <div className="mx-auto mb-4 grid size-11 place-items-center rounded-xl bg-white/[0.04] text-slate-500"><CalendarDays size={19} /></div>
          <h3 className="text-sm font-semibold text-slate-200">No matches found</h3>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-500">Try another sport, date, or search term. Provider data is shown only when available; demo samples are always labeled.</p>
        </div>
      )}
    </div>
  );
}
