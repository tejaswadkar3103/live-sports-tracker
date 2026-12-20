"use client";

import { Circle, CircleDot, Goal, Trophy } from "lucide-react";
import type { Sport } from "@/lib/sports/types";

const options: Array<{ id: Sport; label: string; icon: typeof Goal }> = [
  { id: "football", label: "Football", icon: Goal },
  { id: "cricket", label: "Cricket", icon: CircleDot },
  { id: "basketball", label: "Basketball", icon: Circle },
  { id: "tennis", label: "Tennis", icon: Trophy },
];

export function SportSelector({
  value,
  onChange,
}: {
  value: Sport;
  onChange: (sport: Sport) => void;
}) {
  return (
    <div className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-white/[0.07] bg-[#0d131e] p-1">
      {options.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          aria-pressed={value === id}
          className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-3.5 ${
            value === id ? "bg-lime-300 text-[#10170c] shadow-sm" : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
          }`}
        >
          <Icon size={14} />
          {label}
        </button>
      ))}
    </div>
  );
}
