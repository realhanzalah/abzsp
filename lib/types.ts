export type Priority = "low" | "medium" | "high";

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  createdAt: number;
}

export type Filter = "all" | "active" | "completed";

export const PRIORITY_META: Record<
  Priority,
  { label: string; dot: string; ring: string }
> = {
  low: { label: "Low", dot: "bg-sky-400", ring: "ring-sky-400/40" },
  medium: { label: "Med", dot: "bg-amber-400", ring: "ring-amber-400/40" },
  high: { label: "High", dot: "bg-rose-500", ring: "ring-rose-500/40" },
};
