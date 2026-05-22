"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { TaskStatusPill } from "@/components/TaskStatusPill";
import { formatDate } from "@/lib/date";
import { supabase } from "@/lib/supabase";
import type { AdminTaskRow, User } from "@/lib/types";

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<AdminTaskRow[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assigneeIds, setAssigneeIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadData() {
    setLoading(true);
    const [usersResult, tasksResult] = await Promise.all([
      supabase
        .from("users")
        .select("id,name,avatar_url,created_at")
        .order("created_at", { ascending: true }),
      supabase
        .from("tasks")
        .select(
          "id,title,description,due_date,created_at,task_assignees(id,status,completed_at,users(id,name,avatar_url,created_at))"
        )
        .order("created_at", { ascending: false })
    ]);

    if (usersResult.error || tasksResult.error) {
      setMessage(usersResult.error?.message ?? tasksResult.error?.message ?? "加载失败");
    } else {
      setUsers(usersResult.data ?? []);
      setTasks((tasksResult.data ?? []) as AdminTaskRow[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const canSubmit = useMemo(
    () => title.trim().length > 0 && assigneeIds.length > 0 && !saving,
    [assigneeIds.length, saving, title]
  );

  function toggleAssignee(userId: string) {
    setAssigneeIds((current) =>
      current.includes(userId)
        ? current.filter((id) => id !== userId)
        : [...current, userId]
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    setSaving(true);
    setMessage("");

    const { data: task, error: taskError } = await supabase
      .from("tasks")
      .insert({
        title: title.trim(),
        description: description.trim() || null,
        due_date: dueDate || null
      })
      .select("id")
      .single();

    if (taskError || !task) {
      setMessage(taskError?.message ?? "创建任务失败");
      setSaving(false);
      return;
    }

    const rows = assigneeIds.map((userId) => ({
      task_id: task.id,
      user_id: userId
    }));
    const { error: assigneeError } = await supabase
      .from("task_assignees")
      .insert(rows);

    if (assigneeError) {
      setMessage(assigneeError.message);
    } else {
      setTitle("");
      setDescription("");
      setDueDate("");
      setAssigneeIds([]);
      setMessage("任务已创建");
      await loadData();
    }

    setSaving(false);
  }

  return (
    <main className="min-h-screen bg-mist px-5 py-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/" className="text-sm font-medium text-leaf hover:underline">
              返回成员选择
            </Link>
            <h1 className="mt-2 text-2xl font-semibold text-ink">管理员视角</h1>
          </div>
          <button
            onClick={loadData}
            className="h-10 rounded-md border border-line bg-white px-4 text-sm font-medium hover:border-leaf"
          >
            刷新
          </button>
        </header>

        <section className="mb-8 rounded-md border border-line bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-ink">创建任务</h2>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <label className="grid gap-1 text-sm font-medium text-ink">
              任务标题
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="h-10 rounded-md border border-line px-3 outline-none focus:border-leaf"
                placeholder="例如：整理本周客户名单"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium text-ink">
              任务描述
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="min-h-24 rounded-md border border-line px-3 py-2 outline-none focus:border-leaf"
                placeholder="可选"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium text-ink sm:max-w-xs">
              截止日期
              <input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="h-10 rounded-md border border-line px-3 outline-none focus:border-leaf"
              />
            </label>
            <div>
              <p className="mb-2 text-sm font-medium text-ink">负责人</p>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {users.map((user) => {
                  const checked = assigneeIds.includes(user.id);
                  return (
                    <label
                      key={user.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-md border p-3 ${
                        checked
                          ? "border-leaf bg-emerald-50"
                          : "border-line bg-white hover:border-leaf"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAssignee(user.id)}
                        className="h-4 w-4 accent-leaf"
                      />
                      <Avatar user={user} size="sm" />
                      <span className="text-sm font-medium">{user.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                disabled={!canSubmit}
                className="h-10 rounded-md bg-leaf px-5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {saving ? "创建中..." : "创建任务"}
              </button>
              {message && <p className="text-sm text-slate-600">{message}</p>}
            </div>
          </form>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold text-ink">全部任务完成情况</h2>
          {loading && <p className="text-sm text-slate-500">正在加载任务...</p>}
          {!loading && tasks.length === 0 && (
            <p className="text-sm text-slate-500">还没有任务。</p>
          )}
          <div className="overflow-x-auto rounded-md border border-line bg-white shadow-sm">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="w-1/3 px-4 py-3 font-medium">任务</th>
                  <th className="px-4 py-3 font-medium">截止日期</th>
                  <th className="px-4 py-3 font-medium">负责人完成状态</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id} className="border-t border-line align-top">
                    <td className="px-4 py-4">
                      <p className="font-medium text-ink">{task.title}</p>
                      {task.description && (
                        <p className="mt-1 text-sm leading-6 text-slate-500">
                          {task.description}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-slate-700">
                      {formatDate(task.due_date)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="grid gap-2">
                        {task.task_assignees.map((assignee) => (
                          <div
                            key={assignee.id}
                            className="flex flex-col gap-2 rounded-md bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex items-center gap-2">
                              {(() => {
                                const user = Array.isArray(assignee.users)
                                  ? assignee.users[0]
                                  : assignee.users;

                                return user ? (
                                  <>
                                    <Avatar user={user} size="sm" />
                                    <span className="font-medium">{user.name}</span>
                                  </>
                                ) : null;
                              })()}
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                              <TaskStatusPill status={assignee.status} />
                              <span className="text-xs text-slate-500">
                                {assignee.completed_at
                                  ? new Intl.DateTimeFormat("zh-CN", {
                                      month: "2-digit",
                                      day: "2-digit",
                                      hour: "2-digit",
                                      minute: "2-digit"
                                    }).format(new Date(assignee.completed_at))
                                  : "completed_at: -"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}