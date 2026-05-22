import type { TaskStatus } from "@/lib/types";

type TaskStatusPillProps = {
  status: TaskStatus;
};

export function TaskStatusPill({ status }: TaskStatusPillProps) {
  const isDone = status === "completed";

  return (
    <span
      className={`inline-flex min-w-16 justify-center rounded-full px-2.5 py-1 text-xs font-medium ${
        isDone
          ? "bg-emerald-100 text-emerald-800"
          : "bg-amber-100 text-amber-800"
      }`}
    >
      {isDone ? "已完成" : "未完成"}
    </span>
  );
}
