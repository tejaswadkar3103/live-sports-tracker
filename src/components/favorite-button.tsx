"use client";

import { Bookmark, BookmarkCheck, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Sport } from "@/lib/sports/types";

type FavoriteRecord = { id: string; sport: Sport; teamSlug: string };

export function FavoriteButton({
  sport,
  teamSlug,
  teamName,
  teamLogo,
}: {
  sport: Sport;
  teamSlug: string;
  teamName: string;
  teamLogo: string | null;
}) {
  const [favorite, setFavorite] = useState<FavoriteRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((response) => response.json() as Promise<{ user?: { id: string } | null }>)
      .then(async ({ user }) => {
        if (!user) return null;
        const response = await fetch("/api/favorites");
        return response.ok ? response.json() as Promise<{ favorites: FavoriteRecord[] }> : null;
      })
      .then((result) => {
        const found = result?.favorites.find((item) => item.sport === sport && item.teamSlug === teamSlug);
        if (active && found) setFavorite(found);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [sport, teamSlug]);

  const toggle = async () => {
    setLoading(true);
    setMessage("");
    try {
      if (favorite) {
        const response = await fetch(`/api/favorites?id=${encodeURIComponent(favorite.id)}`, { method: "DELETE" });
        const result = await response.json() as { error?: string };
        if (!response.ok) throw new Error(result.error ?? "Could not remove this team.");
        setFavorite(null);
        setMessage("Team removed from your saved list.");
      } else {
        const response = await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sport, teamSlug, teamName, teamLogo }),
        });
        const result = await response.json() as { favorite?: FavoriteRecord; error?: string };
        if (!response.ok) throw new Error(result.error ?? "Could not save this team.");
        if (result.favorite) setFavorite(result.favorite);
        setMessage("Team saved to your account.");
      }
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "The request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={toggle} disabled={loading} className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition disabled:opacity-60 ${favorite ? "border-lime-300/20 bg-lime-300/[0.08] text-lime-200" : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"}`}>
        {loading ? <LoaderCircle size={14} className="animate-spin" /> : favorite ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
        {favorite ? "Saved team" : "Add to my teams"}
      </button>
      {message && (
        <p role="status" className="mt-2 text-[10px] text-slate-500">
          {message.includes("Sign in") ? <><Link href="/login" className="font-semibold text-lime-200 underline">Sign in</Link> to save this team.</> : message}
        </p>
      )}
    </div>
  );
}
