"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { formatDate, isThisWeek, isToday } from "@/lib/date";
import { supabase } from "@/lib/supabase";
import type { MemberTaskRow, User } from "@/lib/types";

type MemberPageProps = {
  params: {
    userId: string;
  };
};

export default function MemberPage({ params }: MemberPageProps) {
  const [user, setUser] = useState<User | null>(null);
  const [rows, setRows] = useState<MemberTaskRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    const [userResult, tasksResult] = await Promise.all([
      supabase
        .from("users")
        .select("id,name,avatar_url,created_at")
        .eq("id", params.userId)
        .single(),
      supabase
        .from("task_assignees")
        .select("id,status,completed_at,tasks(id,title,description,due_date,created_at)")
        .eq("user_id", params.userId)
    ]);

    if (userResult.error || tasksResult.error) {
      setError(userResult.error?.message ?? tasksResult.error?.message ?? "加载失败");
    } else {
      setUser(userResult.data);
      setRows((tasksResult.data ?? []) as unknown as MemberTaskRow[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, [params.userId]);

  const sortedRows = useMemo(() => {
    return [...rows].sort((a, b) => {
      const aTask = getTask(a);
      const bTask = getTask(b);
      const aDate = aTask?.due_date ?? "9999-12-31";
      const bDate = bTask?.due_date ?? "9999-12-31";
      return aDate.localeCompare(bDate);
    });
  }, [rows]);

  const todayRows = sortedRows.filter(
    (row) => row.status === "todo" && isToday(row.tasks?.due_date ?? null)
  );
  const weekRows = sortedRows.filter(
    (row) =>
      row.status === "todo" &&
      !isToday(row.tasks?.due_date ?? null) &&
      isThisWeek(row.tasks?.due_date ?? null)
  );
  const otherTodoRows = sortedRows.filter(
    (row) =>
      row.status === "todo" &&
      !isToday(row.tasks?.due_date ?? null) &&
      !isThisWeek(row.tasks?.due_date ?? null)
  );
  const completedRows = sortedRows.filter((row) => row.status === "completed");

  async function toggleCompleted(row: MemberTaskRow) {
    const nextCompleted = row.status !== "completed";
    setUpdatingId(row.id);

    const { error: updateError } = await supabase
      .from("task_assignees")
      .update({
        status: nextCompleted ? "completed" : "todo",
        completed_at: nextCompleted ? new Date().toISOString() : null
      })
      .eq("id", row.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setRows((current) =>
        current.map((item) =>
          item.id === row.id
            ? {
                ...item,
                status: nextCompleted ? "completed" : "todo",
                completed_at: nextCompleted ? new Date().toISOString() : null
              }
            : item
        )
      );
    }

    setUpdatingId("");
  }

  return (
    <main className="min-h-screen bg-mist px-5 py-8">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/" className="text-sm font-medium text-leaf hover:underline">
              返回成员选择
            </Link>
            <div className="mt-3 flex items-center gap-3">
              {user && <Avatar user={user} />}
              <div>
                <h1 className="text-2xl font-semibold text-ink">
                  {user ? `${user.name} 的任务` : "成员任务"}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  勾选后只更新你自己的完成状态
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={loadData}
            className="h-10 rounded-md border border-line bg-white px-4 text-sm font-medium hover:border-leaf"
          >
            刷新
          </button>
        </header>

        {loading && <p className="text-sm text-slate-500">正在加载任务...</p>}
        {error && <p className="mb-4 text-sm text-coral">出错了：{error}</p>}
        {!loading && (
          <div className="grid gap-5">
            <TaskSection
              title="今天到期任务"
              rows={todayRows}
              updatingId={updatingId}
              onToggle={toggleCompleted}
            />
            <TaskSection
              title="本周任务"
              rows={weekRows}
              updatingId={updatingId}
              onToggle={toggleCompleted}
            />
            <TaskSection
              title="其他待办"
              rows={otherTodoRows}
              updatingId={updatingId}
              onToggle={toggleCompleted}
            />
            <TaskSection
              title="已完成任务"
              rows={completedRows}
              updatingId={updatingId}
              onToggle={toggleCompleted}
            />
          </div>
        )}
      </div>
    </main>
  );
}

type TaskSectionProps = {
  title: string;
  rows: MemberTaskRow[];
  updatingId: string;
  onToggle: (row: MemberTaskRow) => void;
};

function TaskSection({ title, rows, updatingId, onToggle }: TaskSectionProps) {
  return (
    <section className="rounded-md border border-line bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
          {rows.length}
        </span>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-slate-500">暂无任务</p>
      ) : (
        <div className="grid gap-3">
          {rows.map((row) => {
            const task = row.tasks;
            if (!task) return null;
            const checked = row.status === "completed";

            return (
              <label
                key={row.id}
                className="grid cursor-pointer grid-cols-[auto_1fr] gap-3 rounded-md border border-line p-4 hover:border-leaf"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={updatingId === row.id}
                  onChange={() => onToggle(row)}
                  className="mt-1 h-5 w-5 accent-leaf"
                />
                <span>
                  <span className="block font-medium text-ink">{task.title}</span>
                  {task.description && (
                    <span className="mt-1 block text-sm leading-6 text-slate-500">
                      {task.description}
                    </span>
                  )}
                  <span className="mt-2 block text-sm text-slate-600">
                    截止日期：{formatDate(task.due_date)}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      )}
    </section>
  );
}
