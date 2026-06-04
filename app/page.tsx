"use client";

import { useEffect, useMemo, useState } from "react";
import type { Filter, Priority, Task } from "@/lib/types";
import { useLocalStorage } from "@/lib/useLocalStorage";
import TodoInput from "@/components/TodoInput";
import TodoList from "@/components/TodoList";
import Filters from "@/components/Filters";
import PomodoroTimer from "@/components/PomodoroTimer";
import ThemeToggle from "@/components/ThemeToggle";

const PRIORITY_CYCLE: Record<Priority, Priority> = {
  low: "medium",
  medium: "high",
  high: "low",
};

export default function Home() {
  const [tasks, setTasks] = useLocalStorage<Task[]>("todo.tasks", []);
  const [filter, setFilter] = useLocalStorage<Filter>("todo.filter", "all");
  const [theme, setTheme] = useLocalStorage<"light" | "dark">(
    "todo.theme",
    "dark",
  );
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // Apply the theme class to <html> whenever it changes.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  // ---- Task operations ----
  function addTask(text: string, priority: Priority) {
    const task: Task = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      priority,
      createdAt: Date.now(),
    };
    setTasks((prev) => [task, ...prev]);
  }

  function toggleTask(id: string) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function editTask(id: string, text: string) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, text } : t)));
  }

  function cyclePriority(id: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, priority: PRIORITY_CYCLE[t.priority] } : t,
      ),
    );
  }

  function clearCompleted() {
    setTasks((prev) => prev.filter((t) => !t.completed));
  }

  // ---- Drag & drop reordering ----
  function handleDragOver(overId: string) {
    if (!draggingId || draggingId === overId) return;
    setTasks((prev) => {
      const from = prev.findIndex((t) => t.id === draggingId);
      const to = prev.findIndex((t) => t.id === overId);
      if (from === -1 || to === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }

  // ---- Derived ----
  const visibleTasks = useMemo(() => {
    if (filter === "active") return tasks.filter((t) => !t.completed);
    if (filter === "completed") return tasks.filter((t) => t.completed);
    return tasks;
  }, [tasks, filter]);

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <>
      <PomodoroTimer />

      <main className="mx-auto max-w-2xl px-4 pb-24 pt-28 sm:pt-12">
        {/* Header */}
        <header className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-5xl leading-none text-slate-900 sm:text-6xl dark:text-white">
              TASK<span className="text-violet-500">FORGE</span>
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Get it done, one Pomodoro at a time.
            </p>
          </div>
          <ThemeToggle
            theme={theme}
            onToggle={() => setTheme(theme === "dark" ? "light" : "dark")}
          />
        </header>

        {/* Add task */}
        <div className="mb-5">
          <TodoInput onAdd={addTask} />
        </div>

        {/* Filters + progress */}
        {tasks.length > 0 && (
          <div className="mb-4">
            <Filters
              filter={filter}
              onChange={setFilter}
              total={tasks.length}
              completed={completedCount}
              onClearCompleted={clearCompleted}
            />
          </div>
        )}

        {/* List / empty states */}
        {tasks.length === 0 ? (
          <EmptyState
            title="No tasks yet"
            subtitle="Add your first task above to get started."
          />
        ) : visibleTasks.length === 0 ? (
          <EmptyState
            title="Nothing here"
            subtitle={
              filter === "completed"
                ? "No completed tasks yet — go finish something!"
                : "All done! 🎉 Nothing active right now."
            }
          />
        ) : (
          <TodoList
            tasks={visibleTasks}
            draggingId={draggingId}
            onToggle={toggleTask}
            onDelete={deleteTask}
            onEdit={editTask}
            onCyclePriority={cyclePriority}
            onDragStart={setDraggingId}
            onDragOver={handleDragOver}
            onDrop={() => setDraggingId(null)}
          />
        )}

        <footer className="mt-10 text-center text-xs text-slate-400 dark:text-slate-600">
          Double-click a task to edit · drag ⠿ to reorder · tasks saved in your
          browser
        </footer>
      </main>
    </>
  );
}

function EmptyState({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 py-14 text-center dark:border-white/10">
      <p className="font-display text-2xl text-slate-700 dark:text-slate-200">
        {title}
      </p>
      <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
        {subtitle}
      </p>
    </div>
  );
}
