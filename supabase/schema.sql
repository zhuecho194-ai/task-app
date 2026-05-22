create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  avatar_url text null,
  created_at timestamp with time zone not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text null,
  due_date date null,
  created_at timestamp with time zone not null default now()
);

create table if not exists public.task_assignees (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  status text not null default 'todo' check (status in ('todo', 'completed')),
  completed_at timestamp with time zone null,
  created_at timestamp with time zone not null default now(),
  unique (task_id, user_id)
);

create index if not exists task_assignees_task_id_idx on public.task_assignees(task_id);
create index if not exists task_assignees_user_id_idx on public.task_assignees(user_id);
create index if not exists tasks_due_date_idx on public.tasks(due_date);

alter table public.users enable row level security;
alter table public.tasks enable row level security;
alter table public.task_assignees enable row level security;

drop policy if exists "public read users" on public.users;
drop policy if exists "public read tasks" on public.tasks;
drop policy if exists "public insert tasks" on public.tasks;
drop policy if exists "public read task assignees" on public.task_assignees;
drop policy if exists "public insert task assignees" on public.task_assignees;
drop policy if exists "public update task assignee status" on public.task_assignees;

create policy "public read users"
on public.users for select
using (true);

create policy "public read tasks"
on public.tasks for select
using (true);

create policy "public insert tasks"
on public.tasks for insert
with check (true);

create policy "public read task assignees"
on public.task_assignees for select
using (true);

create policy "public insert task assignees"
on public.task_assignees for insert
with check (true);

create policy "public update task assignee status"
on public.task_assignees for update
using (true)
with check (status in ('todo', 'completed'));

insert into public.users (id, name, avatar_url)
values
  ('00000000-0000-0000-0000-000000000001', '张三', null),
  ('00000000-0000-0000-0000-000000000002', '李四', null),
  ('00000000-0000-0000-0000-000000000003', '王五', null),
  ('00000000-0000-0000-0000-000000000004', '赵六', null),
  ('00000000-0000-0000-0000-000000000005', '钱七', null),
  ('00000000-0000-0000-0000-000000000006', '孙八', null)
on conflict (id) do update
set name = excluded.name,
    avatar_url = excluded.avatar_url;
