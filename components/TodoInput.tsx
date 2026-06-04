"use client";

import { useState } from "react";
import type { Priority } from "@/lib/types";
import { PRIORITY_META } from "@/lib/types";

type Props = {
  onAdd: (text: string, priority: Priority) => void;
};

const ORDER: Priority[] = ["low", "medium", "high"];

export default function TodoInput({ onAdd }: Props) {
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");

  function submit() {
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed, priority);
    setText("");
  }

  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm sm:flex-row sm:items-center dark:border-white/10 dark:bg-white/5">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
        }}
        placeholder="What needs to get done?"
        className="flex-1 bg-transparent px-3 py-2 text-base outline-none placeholder:text-slate-400"
      />
      <div className="flex items-center gap-2">
        <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-white/5">
          {ORDER.map((p) => (
            <button
              key={p}
              onClick={() => setPriority(p)}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                priority === p
                  ? "bg-white shadow dark:bg-white/15"
                  : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${PRIORITY_META[p].dot}`}
              />
              {PRIORITY_META[p].label}
            </button>
          ))}
        </div>
        <button
          onClick={submit}
          className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-violet-500 active:scale-95"
        >
          Add
        </button>
      </div>
    </div>
  );
}
