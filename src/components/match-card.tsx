import { ArrowUpRight, Clock3 } from "lucide-react";
import Link from "next/link";
import type { Match } from "@/lib/sports/types";
import { TeamMark } from "./team-mark";

function formatKickoff(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Time unavailable";
  return date.toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" });
}

export function MatchCard({ match, compact = false, demo = false }: { match: Match; compact?: boolean; demo?: boolean }) {
  const isLive = match.status === "live" && !demo;
  const score = match.homeScore !== null && match.awayScore !== null;

  return (
    <article className={`group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0e1520] transition hover:border-white/[0.13] hover:bg-[#111a27] ${compact ? "p-4" : "p-5"}`}>
      {isLive && <div className="absolute left-0 top-0 h-full w-[2px] bg-rose-400" />}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 text-[11px] font-medium text-slate-500">
          <span className="truncate">{match.competition}</span>
          <span className="size-1 rounded-full bg-slate-700" />
          <span className="shrink-0">{match.sport}</span>
        </div>
        {demo ? (
          <span className="shrink-0 rounded-full border border-amber-300/15 bg-amber-200/[0.06] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-amber-200">Demo</span>
        ) : isLive ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-rose-400/10 px-2 py-1 text-[10px] font-bold text-rose-300">
            <span className="size-1.5 animate-pulse rounded-full bg-rose-400" />
            {match.liveMinute || "LIVE"}
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium text-slate-500">
            <Clock3 size={12} />
            {match.status === "finished" ? "FT" : formatKickoff(match.startsAt)}
          </span>
        )}
      </div>
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3">
        <Link href={`/teams/${match.sport}/${match.homeSlug}`} className="flex min-w-0 items-center gap-3 text-sm font-semibold text-slate-200 hover:text-white">
          <TeamMark name={match.home} logo={match.homeLogo} className="size-9" />
          <span className="truncate">{match.home}</span>
        </Link>
        <span className={`text-right text-lg font-bold tabular-nums ${score ? "text-white" : "text-slate-700"}`}>{match.homeScore ?? "—"}</span>
        <Link href={`/teams/${match.sport}/${match.awaySlug}`} className="flex min-w-0 items-center gap-3 text-sm font-semibold text-slate-200 hover:text-white">
          <TeamMark name={match.away} logo={match.awayLogo} className="size-9" />
          <span className="truncate">{match.away}</span>
        </Link>
        <span className={`text-right text-lg font-bold tabular-nums ${score ? "text-white" : "text-slate-700"}`}>{match.awayScore ?? "—"}</span>
      </div>
      {!compact && (
        <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
          <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-600">{match.statusText}</span>
          {match.matchUrl && (
            <a href={`https://sportscore.com${match.matchUrl}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 transition hover:text-lime-200">
              Match details <ArrowUpRight size={12} />
            </a>
          )}
        </div>
      )}
    </article>
  );
}
