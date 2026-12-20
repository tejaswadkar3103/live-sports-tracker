"use client";

import { CalendarDays, LogIn, Save, ShieldCheck, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Sport } from "@/lib/sports/types";

type ProfileData = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  preference: {
    favoriteSport: Sport;
    refreshIntervalSeconds: number;
    theme: string;
  } | null;
  _count: { favorites: number };
};

async function fetchProfile() {
  const sessionResponse = await fetch("/api/auth/me");
  const session = await sessionResponse.json() as { user?: { id: string } | null };
  if (!session.user) throw new Error("Sign in to view your profile.");
  const response = await fetch("/api/profile", { cache: "no-store" });
  const result = await response.json() as { profile?: ProfileData; error?: string };
  if (!response.ok) throw new Error(result.error ?? "Could not load your profile.");
  if (!result.profile) throw new Error("Profile data was not returned.");
  return result.profile;
}

const sports: Sport[] = ["football", "cricket", "basketball", "tennis"];

export function ProfileView() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [name, setName] = useState("");
  const [favoriteSport, setFavoriteSport] = useState<Sport>("football");
  const [refreshIntervalSeconds, setRefreshIntervalSeconds] = useState(90);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const current = await fetchProfile();
      setProfile(current);
      setName(current.name);
      setFavoriteSport(current.preference?.favoriteSport ?? "football");
      setRefreshIntervalSeconds(current.preference?.refreshIntervalSeconds ?? 90);
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load your profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchProfile()
      .then((current) => {
        if (active) {
          setProfile(current);
          setName(current.name);
          setFavoriteSport(current.preference?.favoriteSport ?? "football");
          setRefreshIntervalSeconds(current.preference?.refreshIntervalSeconds ?? 90);
          setError("");
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load your profile.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, favoriteSport, refreshIntervalSeconds }),
      });
      const result = await response.json() as { profile?: ProfileData; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not save your profile.");
      if (profile && result.profile) setProfile({ ...profile, ...result.profile });
      setSaved(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="space-y-4"><div className="h-10 w-64 animate-pulse rounded-lg bg-white/[0.04]" /><div className="h-72 max-w-2xl animate-pulse rounded-2xl bg-white/[0.025]" /></div>;

  if (!profile && error.includes("Sign in")) {
    return (
      <div className="space-y-7">
        <header><div className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-lime-300">Account / settings</div><h1 className="text-3xl font-semibold text-white">Your profile.</h1></header>
        <div className="max-w-xl rounded-2xl border border-white/[0.07] bg-[#0e1520] px-6 py-12 text-center">
          <LogIn size={23} className="mx-auto mb-3 text-slate-500" /><h2 className="text-sm font-semibold text-white">Sign in to manage your profile</h2>
          <p className="mt-2 text-xs text-slate-500">Profile settings and favourites are private to your local account.</p>
          <Link href="/login" className="mt-5 inline-flex rounded-xl bg-lime-300 px-4 py-2.5 text-xs font-bold text-[#10170c]">Sign in</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <header><div className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-lime-300">Account / settings</div><h1 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-[38px]">Your profile.</h1><p className="mt-2 text-sm text-slate-400">Manage the preferences and teams linked to your local account.</p></header>
      {error && <div role="alert" className="max-w-2xl rounded-xl border border-rose-400/20 bg-rose-400/[0.05] p-3 text-xs text-rose-200">{error} <button onClick={() => void load()} className="ml-2 underline">Retry</button></div>}
      {profile && (
        <div className="grid max-w-4xl gap-5 lg:grid-cols-[1.4fr_0.8fr]">
          <form onSubmit={save} className="rounded-2xl border border-white/[0.07] bg-[#0e1520] p-5 sm:p-6">
            <div className="mb-6 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-lime-300/[0.1] text-lime-200"><ShieldCheck size={18} /></span><div><h2 className="text-sm font-semibold text-white">Account settings</h2><p className="mt-1 text-[10px] text-slate-500">Your information stays in the local database.</p></div></div>
            <label className="mb-4 block space-y-2 text-[11px] font-semibold text-slate-400">Display name<input value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={60} required className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#080c14] px-3 text-sm text-slate-100 outline-none focus:border-lime-300/40" /></label>
            <label className="mb-4 block space-y-2 text-[11px] font-semibold text-slate-400">Email address<input value={profile.email} readOnly className="h-11 w-full rounded-xl border border-white/[0.06] bg-[#080c14]/70 px-3 text-sm text-slate-500 outline-none" /></label>
            <label className="block space-y-2 text-[11px] font-semibold text-slate-400">Favorite sport<select value={favoriteSport} onChange={(event) => setFavoriteSport(event.target.value as Sport)} className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#080c14] px-3 text-sm capitalize text-slate-100 outline-none focus:border-lime-300/40">{sports.map((sport) => <option key={sport} value={sport} className="bg-[#0e1520]">{sport}</option>)}</select></label>
            <label className="mt-4 block space-y-2 text-[11px] font-semibold text-slate-400">Live score refresh<select value={refreshIntervalSeconds} onChange={(event) => setRefreshIntervalSeconds(Number(event.target.value))} className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#080c14] px-3 text-sm text-slate-100 outline-none focus:border-lime-300/40"><option value={60} className="bg-[#0e1520]">Every minute</option><option value={90} className="bg-[#0e1520]">Every 90 seconds</option><option value={120} className="bg-[#0e1520]">Every 2 minutes</option></select><span className="block text-[10px] font-normal text-slate-600">Refreshes only while a live scores page is visible.</span></label>
            {saved && <p role="status" className="mt-4 text-xs text-lime-200">Profile saved successfully.</p>}
            <button disabled={saving} className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-lime-300 px-4 text-xs font-bold text-[#10170c] disabled:opacity-60"><Save size={14} />{saving ? "Saving…" : "Save changes"}</button>
          </form>
          <aside className="space-y-3">
            <div className="rounded-2xl border border-white/[0.07] bg-[#0e1520] p-5"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg bg-white/[0.04] text-slate-300"><Star size={16} /></span><div><div className="text-xs font-semibold text-white">Saved teams</div><div className="mt-1 text-[10px] text-slate-500">{profile._count.favorites} teams in your list</div></div></div><Link href="/my-teams" className="mt-4 inline-block text-[10px] font-semibold text-lime-200">Manage my teams →</Link></div>
            <div className="rounded-2xl border border-white/[0.07] bg-[#0e1520] p-5"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg bg-white/[0.04] text-slate-300"><CalendarDays size={16} /></span><div><div className="text-xs font-semibold text-white">Member since</div><div className="mt-1 text-[10px] text-slate-500">{new Date(profile.createdAt).toLocaleDateString()}</div></div></div></div>
            <div className="rounded-2xl border border-white/[0.07] bg-[#0e1520] p-5"><div className="text-xs font-semibold text-white">Interface theme</div><div className="mt-2 text-[10px] capitalize text-slate-500">{profile.preference?.theme ?? "dark"} · dark dashboard</div></div>
          </aside>
        </div>
      )}
    </div>
  );
}
