"use client";

import { Bookmark, LogIn, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { FavoriteTeam } from "@/lib/sports/types";
import { TeamMark } from "./team-mark";

async function fetchFavoriteTeams() {
  const sessionResponse = await fetch("/api/auth/me");
  const session = await sessionResponse.json() as { user?: { id: string } | null };
  if (!session.user) throw new Error("Sign in to view your saved teams.");
  const response = await fetch("/api/favorites");
  const result = await response.json() as { favorites?: FavoriteTeam[]; error?: string };
  if (!response.ok) throw new Error(result.error ?? "Could not load your saved teams.");
  return result.favorites ?? [];
}

export function MyTeamsView() {
  const [favorites, setFavorites] = useState<FavoriteTeam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setFavorites(await fetchFavoriteTeams());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load your saved teams.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchFavoriteTeams()
      .then((result) => { if (active) setFavorites(result); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Could not load your saved teams."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const remove = async (id: string) => {
    try {
      const response = await fetch(`/api/favorites?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not remove this team.");
      setFavorites((current) => current.filter((team) => team.id !== id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not remove this team.");
    }
  };

  return (
    <div className="space-y-7">
      <header>
        <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-lime-300">Your workspace / saved</div>
        <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-[38px]">My teams.</h1>
        <p className="mt-2 text-sm text-slate-400">A personal shortlist of teams, saved securely to your local account.</p>
      </header>
      {error.includes("Sign in") ? (
        <div className="rounded-2xl border border-white/[0.07] bg-[#0e1520] px-6 py-12 text-center">
          <LogIn size={23} className="mx-auto mb-3 text-slate-500" />
          <h2 className="text-sm font-semibold text-white">Sign in to see your teams</h2>
          <p className="mt-2 text-xs text-slate-500">Your saved teams belong to your local account.</p>
          <Link href="/login" className="mt-5 inline-flex rounded-xl bg-lime-300 px-4 py-2.5 text-xs font-bold text-[#10170c]">Sign in</Link>
        </div>
      ) : error ? (
        <div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.05] p-4 text-sm text-rose-200">{error} <button onClick={() => void load()} className="ml-2 underline">Retry</button></div>
      ) : loading ? (
        <div className="grid gap-3 sm:grid-cols-2">{[1, 2, 3, 4].map((item) => <div key={item} className="h-24 animate-pulse rounded-2xl bg-white/[0.025]" />)}</div>
      ) : favorites.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {favorites.map((team) => (
            <article key={team.id} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#0e1520] p-4">
              <TeamMark name={team.teamName} logo={team.teamLogo} className="size-10 rounded-xl bg-white/[0.04] text-xs" />
              <div className="min-w-0 flex-1">
                <Link href={`/teams/${team.sport}/${team.teamSlug}`} className="block truncate text-sm font-semibold text-white hover:text-lime-200">{team.teamName}</Link>
                <div className="mt-1 text-[10px] uppercase text-slate-600">{team.sport}</div>
              </div>
              <button onClick={() => void remove(team.id)} aria-label={`Remove ${team.teamName}`} className="rounded-lg p-2 text-slate-600 transition hover:bg-rose-400/10 hover:text-rose-300"><Trash2 size={15} /></button>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/10 px-6 py-16 text-center">
          <Bookmark className="mx-auto mb-3 text-slate-600" size={22} />
          <h2 className="text-sm font-semibold text-slate-200">Your list is empty</h2>
          <p className="mt-2 text-xs text-slate-500">Explore teams and choose “Add to my teams” to start your list.</p>
          <Link href="/teams" className="mt-5 inline-flex rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/[0.05]">Explore teams</Link>
        </div>
      )}
    </div>
  );
}
