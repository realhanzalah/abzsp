"use client";

import type { Filter } from "@/lib/types";

type Props = {
  filter: Filter;
  onChange: (f: Filter) => void;
  total: number;
  completed: number;
  onClearCompleted: () => void;
};

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "completed", label: "Completed" },
];

export default function Filters({
  filter,
  onChange,
  total,
  completed,
  onClearCompleted,
}: Props) {
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className="flex flex-col gap-3">
      {/* Progress */}
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="shrink-0 text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
          {completed} / {total} done
        </span>
      </div>

      {/* Filter tabs + clear */}
      <div className="flex items-center justify-between">
        <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-white/5">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => onChange(f.key)}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                filter === f.key
                  ? "bg-white text-slate-900 shadow dark:bg-white/15 dark:text-white"
                  : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button
          onClick={onClearCompleted}
          disabled={completed === 0}
          className="text-sm font-medium text-slate-400 transition hover:text-rose-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-slate-400"
        >
          Clear completed
        </button>
      </div>
    </div>
  );
}
