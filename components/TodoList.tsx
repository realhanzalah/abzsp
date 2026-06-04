"use client";

import type { Task } from "@/lib/types";
import TodoItem from "./TodoItem";

type Props = {
  tasks: Task[];
  draggingId: string | null;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
  onCyclePriority: (id: string) => void;
  onDragStart: (id: string) => void;
  onDragOver: (id: string) => void;
  onDrop: () => void;
};

export default function TodoList({
  tasks,
  draggingId,
  onToggle,
  onDelete,
  onEdit,
  onCyclePriority,
  onDragStart,
  onDragOver,
  onDrop,
}: Props) {
  return (
    <ul className="flex flex-col gap-2">
      {tasks.map((task) => (
        <TodoItem
          key={task.id}
          task={task}
          isDragging={draggingId === task.id}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
          onCyclePriority={onCyclePriority}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDrop={onDrop}
        />
      ))}
    </ul>
  );
}
