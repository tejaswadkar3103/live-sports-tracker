"use client";

import { AlertCircle, Trophy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSportsData } from "@/hooks/use-sports-data";
import type { ScorerRow, Sport, StandingRow } from "@/lib/sports/types";
import { DataSourceBadge } from "./data-source-badge";
import { SportSelector } from "./sport-selector";

type StandingsResponse = {
  competition: string;
  rows: StandingRow[];
  source: "sportscore" | "demo";
  notice: string | null;
};
type ScorersResponse = {
  competition: string;
  rows: ScorerRow[];
  source: "sportscore" | "demo";
  notice: string | null;
};

export function LeaguesView() {
  const [sport, setSport] = useState<Sport>("football");
  const [slug, setSlug] = useState("");
  const [table, setTable] = useState<StandingsResponse | null>(null);
  const [scorers, setScorers] = useState<ScorersResponse | null>(null);
  const [loadedFor, setLoadedFor] = useState("");
  const [error, setError] = useState<{ key: string; message: string } | null>(null);
  const { data: matches, loading } = useSportsData(sport);

  const competitions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const match of matches?.sport === sport ? matches.matches : []) {
      if (match.competitionSlug) seen.set(match.competitionSlug, match.competition);
    }
    return Array.from(seen, ([value, label]) => ({ value, label }));
  }, [matches, sport]);
  const selectedSlug = slug || competitions[0]?.value || (matches ? "demo-premier-division" : "");
  const requestKey = `${sport}:${selectedSlug}`;
  const loadingDetails = Boolean(selectedSlug) && loadedFor !== requestKey;
  const visibleError = error?.key === requestKey ? error.message : "";

  useEffect(() => {
    if (!selectedSlug) return;
    let active = true;
    Promise.all([
      fetch(`/api/sports/${sport}/standings?slug=${encodeURIComponent(selectedSlug)}`, { cache: "no-store" }),
      fetch(`/api/sports/${sport}/scorers?slug=${encodeURIComponent(selectedSlug)}`, { cache: "no-store" }),
    ])
      .then(async ([standingsResponse, scorersResponse]) => {
        if (!standingsResponse.ok || !scorersResponse.ok) throw new Error("Competition details could not be loaded.");
        const [standings, topScorers] = await Promise.all([
          standingsResponse.json() as Promise<StandingsResponse>,
          scorersResponse.json() as Promise<ScorersResponse>,
        ]);
        if (active) {
          setTable(standings);
          setScorers(topScorers);
          setError(null);
        }
      })
      .catch((reason: unknown) => {
        if (active) setError({
          key: requestKey,
          message: reason instanceof Error ? reason.message : "Competition details could not be loaded.",
        });
      })
      .finally(() => {
        if (active) setLoadedFor(requestKey);
      });
    return () => { active = false; };
  }, [requestKey, selectedSlug, sport]);

  const selectSport = (value: Sport) => {
    setSport(value);
    setSlug("");
    setTable(null);
    setScorers(null);
  };

  return (
    <div className="space-y-7">
      <header>
        <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-lime-300">Explore / competition centre</div>
        <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-[38px]">Leagues & standings.</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">Follow the table, form, and available player leaders. Data appears only when the provider supplies a verified competition feed.</p>
      </header>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SportSelector value={sport} onChange={selectSport} />
        <label className="flex h-10 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0e1520] px-3 text-xs text-slate-500">
          <Trophy size={14} />
          <select value={selectedSlug} onChange={(event) => setSlug(event.target.value)} className="max-w-[240px] bg-transparent text-xs text-slate-200 outline-none">
            {!competitions.length && <option value="demo-premier-division" className="bg-[#0e1520]">{loading ? "Finding competitions…" : "Demo competition"}</option>}
            {competitions.map((item) => <option key={item.value} value={item.value} className="bg-[#0e1520]">{item.label}</option>)}
          </select>
        </label>
      </div>
      {matches?.notice && <p className="rounded-xl border border-amber-300/15 bg-amber-200/[0.04] p-3 text-xs leading-5 text-amber-100/80">{matches.notice}</p>}
      {visibleError && <div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.05] p-3 text-xs text-rose-200">{visibleError}</div>}

      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0e1520]">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-500">League table</div>
            <h2 className="mt-1 text-lg font-semibold text-white">{table?.competition ?? "Competition standings"}</h2>
          </div>
          {table && <DataSourceBadge source={table.source} />}
        </div>
        {loadingDetails ? (
          <div className="space-y-3 p-5">{[1, 2, 3, 4, 5].map((item) => <div key={item} className="h-9 animate-pulse rounded-lg bg-white/[0.03]" />)}</div>
        ) : table?.rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left">
              <thead><tr className="border-b border-white/[0.06] text-[9px] uppercase tracking-[0.12em] text-slate-600">
                <th className="px-5 py-3 font-semibold">#</th><th className="py-3 font-semibold">Team</th><th className="px-3 py-3 text-center font-semibold">P</th><th className="px-3 py-3 text-center font-semibold">W</th>
                {sport === "basketball" ? (
                  <><th className="px-3 py-3 text-center font-semibold">L</th><th className="px-3 py-3 text-center font-semibold">Win %</th></>
                ) : (
                  <><th className="px-3 py-3 text-center font-semibold">D</th><th className="px-3 py-3 text-center font-semibold">L</th><th className="px-3 py-3 text-center font-semibold">GD</th><th className="px-5 py-3 text-right font-semibold">PTS</th></>
                )}
              </tr></thead>
              <tbody>
                {table.rows.map((row) => (
                  <tr key={`${row.position}-${row.teamSlug}`} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-500">{String(row.position).padStart(2, "0")}</td>
                    <td className="py-3.5 text-xs font-semibold text-slate-200">{row.team}</td>
                    <td className="px-3 py-3.5 text-center text-xs text-slate-500">{row.played ?? "—"}</td>
                    <td className="px-3 py-3.5 text-center text-xs text-slate-500">{row.wins ?? "—"}</td>
                    {sport === "basketball" ? (
                      <><td className="px-3 py-3.5 text-center text-xs text-slate-500">{row.losses ?? "—"}</td><td className="px-3 py-3.5 text-center text-xs text-slate-500">{row.winPercentage ?? "—"}</td></>
                    ) : (
                      <><td className="px-3 py-3.5 text-center text-xs text-slate-500">{row.draws ?? "—"}</td><td className="px-3 py-3.5 text-center text-xs text-slate-500">{row.losses ?? "—"}</td><td className="px-3 py-3.5 text-center text-xs text-slate-500">{row.goalDifference ?? "—"}</td><td className="px-5 py-3.5 text-right text-xs font-bold text-white">{row.points ?? "—"}</td></>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-12 text-center">
            <AlertCircle size={19} className="mx-auto mb-2 text-slate-600" />
            <p className="text-xs font-medium text-slate-300">Standings are not available</p>
            <p className="mt-1 text-[10px] text-slate-600">The provider did not return a verified table for this competition.</p>
          </div>
        )}
        {table?.notice && <p className="border-t border-white/[0.05] px-5 py-3 text-[10px] leading-5 text-amber-100/70">{table.notice}</p>}
      </section>

      <section className="rounded-2xl border border-white/[0.07] bg-[#0e1520] p-5">
        <div className="flex items-center justify-between gap-4">
          <div><h2 className="text-sm font-semibold text-white">Top scorers</h2><p className="mt-1 text-[10px] text-slate-500">Player statistics shown only when published by SportScore.</p></div>
          {scorers && <DataSourceBadge source={scorers.source} />}
        </div>
        {scorers?.rows.length ? (
          <div className="mt-4 divide-y divide-white/[0.05]">
            {scorers.rows.slice(0, 5).map((player) => (
              <div key={player.playerSlug} className="flex items-center gap-3 py-3">
                <span className="w-5 text-xs font-bold text-slate-600">{player.rank}</span>
                <div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold text-slate-200">{player.player}</div><div className="mt-1 text-[10px] text-slate-600">{player.team}</div></div>
                <span className="text-sm font-bold text-white">{player.value} <span className="text-[9px] font-medium text-slate-600">{player.statLabel.toUpperCase()}</span></span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-dashed border-white/[0.07] px-4 py-5 text-xs text-slate-500">{scorers?.notice ?? "No scorer statistics are available for this competition."}</p>
        )}
      </section>
    </div>
  );
}
