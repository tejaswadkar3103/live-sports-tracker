import type { DataSource } from "@/lib/sports/types";

export function DataSourceBadge({
  source,
  updatedAt,
}: {
  source: DataSource;
  updatedAt?: string;
}) {
  if (source === "demo") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/20 bg-amber-200/[0.08] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.09em] text-amber-200">
        <span className="size-1.5 rounded-full bg-amber-300" />
        Demo · Not live
      </span>
    );
  }

  const updatedTime = updatedAt ? new Date(updatedAt) : null;
  const formattedTime = updatedTime && !Number.isNaN(updatedTime.getTime())
    ? updatedTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : null;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-300/15 bg-lime-200/[0.06] px-2.5 py-1 text-[10px] font-semibold text-lime-200">
      <span className="size-1.5 rounded-full bg-lime-300" />
      SportScore
      {formattedTime && <span className="font-normal text-lime-100/60">· Updated {formattedTime}</span>}
    </span>
  );
}
