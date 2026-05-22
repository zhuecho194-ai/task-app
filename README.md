# 15 人以内小团队任务打卡 MVP

这是一个轻量级组内任务分发和完成勾选网页，不做复杂项目管理、登录鉴权、评论、通知、权限、文件上传、工时统计和聊天。

## 1. 项目结构

```text
.
├── app
│   ├── admin
│   │   └── page.tsx
│   ├── member
│   │   └── [userId]
│   │       └── page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components
│   ├── Avatar.tsx
│   └── TaskStatusPill.tsx
├── lib
│   ├── date.ts
│   ├── supabase.ts
│   └── types.ts
├── supabase
│   └── schema.sql
├── .env.example
├── .eslintrc.json
├── .gitignore
├── next.config.mjs
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

## 2. Supabase SQL 建表语句

在 Supabase Dashboard 的 SQL Editor 中执行 `supabase/schema.sql`。

核心表：

- `users`：成员列表，预设 15 人以内即可。
- `tasks`：任务基础信息，不保存完成状态。
- `task_assignees`：任务和成员的分配关系，并保存每个成员自己的 `status` 和 `completed_at`。

MVP 为了不接入登录，SQL 中开启了 RLS，并给匿名访问配置了公开读、创建任务、创建分配、更新完成状态的策略。正式使用前建议加上登录和管理员权限。

## 3. 环境变量配置说明

复制 `.env.example` 为 `.env.local`：

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

这两个值在 Supabase Dashboard 的 Project Settings -> API 中获取。

## 4. Next.js 页面和组件实现

- `/`：成员选择页。成员点击自己的名字进入个人任务页。
- `/member/[userId]`：成员任务页。展示今天到期、本周任务、其他待办、已完成任务。勾选 checkbox 时更新 `task_assignees.status` 和 `task_assignees.completed_at`。
- `/admin`：管理员页。可以创建任务、选择多个负责人、查看所有任务和每个负责人的完成状态及完成时间。

关键实现文件：

- `app/page.tsx`
- `app/member/[userId]/page.tsx`
- `app/admin/page.tsx`
- `lib/supabase.ts`
- `lib/types.ts`
- `components/Avatar.tsx`
- `components/TaskStatusPill.tsx`

## 5. 本地运行步骤

```bash
npm install
npm run dev
```

打开：

- `http://localhost:3000`
- `http://localhost:3000/admin`

## 6. Vercel 部署步骤

1. 将项目推送到 GitHub。
2. 在 Vercel 新建项目并导入该仓库。
3. 在 Vercel Project Settings -> Environment Variables 添加：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. 部署。
5. 在 Supabase SQL Editor 执行 `supabase/schema.sql`。

部署后先访问首页选择成员，再访问 `/admin` 创建任务。
"# task-app" 
