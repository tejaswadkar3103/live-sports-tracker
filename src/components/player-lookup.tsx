"use client";

import { Search, UserRound } from "lucide-react";
import { useState } from "react";
import type { PlayerProfile, Sport } from "@/lib/sports/types";
import { DataSourceBadge } from "./data-source-badge";
import { SportSelector } from "./sport-selector";

const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function PlayerLookup() {
  const [sport, setSport] = useState<Sport>("football");
  const [name, setName] = useState("");
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lookup = async (value: string, selectedSport = sport) => {
    const slug = slugify(value);
    if (!slug) {
      setError("Enter a player name to search.");
      return;
    }
    setName(value);
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/sports/${selectedSport}/player?slug=${encodeURIComponent(slug)}`, { cache: "no-store" });
      if (!response.ok) throw new Error("The player profile could not be loaded.");
      setPlayer(await response.json() as PlayerProfile);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The player profile could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-7">
      <header>
        <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-lime-300">Explore / athletes</div>
        <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-[38px]">Player profiles.</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">Search a name to look up a SportScore profile. Only provider-published stats are shown; unavailable figures stay blank.</p>
      </header>
      <SportSelector value={sport} onChange={(value) => { setSport(value); setPlayer(null); }} />
      <form onSubmit={(event) => { event.preventDefault(); void lookup(name); }} className="flex max-w-2xl flex-col gap-2 sm:flex-row">
        <label className="flex h-12 flex-1 items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0e1520] px-4 text-slate-500 focus-within:border-lime-300/40">
          <Search size={16} /><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Player name (e.g. Lionel Messi)" className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-600" />
        </label>
        <button disabled={loading} className="h-12 rounded-xl bg-lime-300 px-5 text-xs font-bold text-[#10170c] transition hover:bg-lime-200 disabled:opacity-60">{loading ? "Searching…" : "Search player"}</button>
      </form>
      <div className="flex flex-wrap gap-2 text-[10px] text-slate-600">
        <span className="mr-1 py-2">Try verified profile slugs:</span>
        <button onClick={() => { setSport("football"); void lookup("Lionel Messi", "football"); }} className="rounded-lg border border-white/[0.08] px-3 py-2 text-slate-400 hover:text-white">Lionel Messi · Football</button>
        <button onClick={() => { setSport("basketball"); void lookup("Luka Doncic", "basketball"); }} className="rounded-lg border border-white/[0.08] px-3 py-2 text-slate-400 hover:text-white">Luka Dončić · Basketball</button>
      </div>
      {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.05] p-3 text-xs text-rose-200">{error}</p>}
      {player && (
        <article className="max-w-3xl rounded-2xl border border-white/[0.07] bg-[#0e1520] p-5 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="grid size-16 shrink-0 place-items-center rounded-2xl border border-white/[0.07] bg-white/[0.035] text-slate-400"><UserRound size={27} /></div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3"><h2 className="text-xl font-semibold text-white">{player.name}</h2><DataSourceBadge source={player.source} /></div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400">
                {player.team && <span>Team · {player.team}</span>}
                {player.position && <span>Position · {player.position}</span>}
                {player.country && <span>Country · {player.country}</span>}
                {!player.team && !player.position && !player.country && <span>Additional profile information is not published.</span>}
              </div>
              {player.notice && <p className="mt-4 text-xs leading-5 text-amber-100/70">{player.notice}</p>}
            </div>
          </div>
          <div className="mt-6 border-t border-white/[0.06] pt-5">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">Available statistics</h3>
            {Object.keys(player.stats).length ? (
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {Object.entries(player.stats).map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-white/[0.025] p-3"><div className="text-[10px] capitalize text-slate-500">{label.replace(/[_-]/g, " ")}</div><div className="mt-1 text-sm font-semibold text-white">{value ?? "—"}</div></div>
                ))}
              </div>
            ) : <p className="mt-2 text-xs text-slate-500">No verified statistics are currently published for this player.</p>}
          </div>
        </article>
      )}
      {!player && !loading && !error && (
        <div className="max-w-3xl rounded-2xl border border-dashed border-white/10 px-6 py-14 text-center">
          <UserRound size={22} className="mx-auto mb-3 text-slate-600" />
          <h2 className="text-sm font-semibold text-slate-200">Look up a player</h2>
          <p className="mt-2 text-xs text-slate-500">Choose a sport and enter a player name. Search uses the provider’s documented player slug format.</p>
        </div>
      )}
    </div>
  );
}
