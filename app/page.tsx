"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { supabase } from "@/lib/supabase";
import type { User } from "@/lib/types";

export default function HomePage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUsers() {
      const { data, error: queryError } = await supabase
        .from("users")
        .select("id,name,avatar_url,created_at")
        .order("created_at", { ascending: true });

      if (queryError) {
        setError(queryError.message);
      } else {
        setUsers(data ?? []);
      }
      setLoading(false);
    }

    loadUsers();
  }, []);

  return (
    <main className="min-h-screen bg-mist px-5 py-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-leaf">Team Check-in</p>
            <h1 className="text-3xl font-semibold tracking-normal text-ink">
              小团队任务打卡
            </h1>
          </div>
          <Link
            href="/admin"
            className="inline-flex h-10 items-center justify-center rounded-md bg-ink px-4 text-sm font-medium text-white hover:bg-black"
          >
            管理员视角
          </Link>
        </header>

        <section>
          <h2 className="mb-4 text-lg font-semibold text-ink">选择成员</h2>
          {loading && <p className="text-sm text-slate-500">正在加载成员...</p>}
          {error && <p className="text-sm text-coral">加载失败：{error}</p>}
          {!loading && !error && users.length === 0 && (
            <p className="text-sm text-slate-500">
              还没有成员，请先在 Supabase 执行 SQL 种子数据。
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {users.map((user) => (
              <Link
                key={user.id}
                href={`/member/${user.id}`}
                className="flex items-center gap-3 rounded-md border border-line bg-white p-4 shadow-sm transition hover:border-leaf hover:shadow"
              >
                <Avatar user={user} />
                <span className="font-medium text-ink">{user.name}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
