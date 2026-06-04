"use client";

import { useEffect, useRef, useState } from "react";
import type { Task } from "@/lib/types";
import { PRIORITY_META } from "@/lib/types";

type Props = {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
  onCyclePriority: (id: string) => void;
  // drag-and-drop
  onDragStart: (id: string) => void;
  onDragOver: (id: string) => void;
  onDrop: () => void;
  isDragging: boolean;
};

export default function TodoItem({
  task,
  onToggle,
  onDelete,
  onEdit,
  onCyclePriority,
  onDragStart,
  onDragOver,
  onDrop,
  isDragging,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.text);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  function commit() {
    const trimmed = draft.trim();
    if (trimmed) onEdit(task.id, trimmed);
    else setDraft(task.text);
    setEditing(false);
  }

  const meta = PRIORITY_META[task.priority];

  return (
    <li
      draggable={!editing}
      onDragStart={() => onDragStart(task.id)}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver(task.id);
      }}
      onDrop={onDrop}
      onDragEnd={onDrop}
      className={`group flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm transition dark:border-white/10 dark:bg-white/5 ${
        isDragging ? "opacity-40" : "animate-pop-in"
      }`}
    >
      {/* Drag handle */}
      <span
        className="cursor-grab text-slate-300 transition group-hover:text-slate-400 active:cursor-grabbing dark:text-white/20"
        aria-hidden
      >
        ⠿
      </span>

      {/* Checkbox */}
      <button
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? "Mark as not done" : "Mark as done"}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
          task.completed
            ? "border-violet-600 bg-violet-600 text-white"
            : "border-slate-300 hover:border-violet-500 dark:border-white/25"
        }`}
      >
        {task.completed && (
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
            <path
              d="M3.5 8.5l3 3 6-7"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      {/* Priority pill (click to cycle) */}
      <button
        onClick={() => onCyclePriority(task.id)}
        title={`Priority: ${meta.label} (click to change)`}
        className={`flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1 ${meta.ring}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
        {meta.label}
      </button>

      {/* Text / inline editor */}
      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") {
              setDraft(task.text);
              setEditing(false);
            }
          }}
          className="flex-1 rounded-md bg-slate-100 px-2 py-1 text-base outline-none ring-2 ring-violet-500 dark:bg-white/10"
        />
      ) : (
        <span
          onDoubleClick={() => setEditing(true)}
          className={`flex-1 cursor-text break-words text-base transition-all duration-200 ${
            task.completed
              ? "text-slate-400 line-through decoration-2 dark:text-slate-500"
              : "text-slate-800 dark:text-slate-100"
          }`}
        >
          {task.text}
        </span>
      )}

      {/* Delete */}
      <button
        onClick={() => onDelete(task.id)}
        aria-label="Delete task"
        className="shrink-0 rounded-lg p-1.5 text-slate-300 opacity-0 transition hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100 dark:text-white/30 dark:hover:bg-rose-500/10"
      >
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
          <path
            d="M3 4h10M6.5 4V3h3v1M5 4l.5 9h5l.5-9"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </li>
  );
}
