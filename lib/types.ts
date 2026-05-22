export type TaskStatus = "todo" | "completed";

export type User = {
  id: string;
  name: string;
  avatar_url: string | null;
  created_at?: string;
};

export type Task = {
  id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  created_at: string;
};

export type TaskAssignee = {
  id: string;
  task_id: string;
  user_id: string;
  status: TaskStatus;
  completed_at: string | null;
  created_at: string;
};

export type MemberTaskRow = Pick<
  TaskAssignee,
  "id" | "status" | "completed_at"
> & {
  tasks: Task | Task[] | null;
};

export type AdminTaskRow = Task & {
  task_assignees: Array<
    Pick<TaskAssignee, "id" | "status" | "completed_at"> & {
      users: User | User[] | null;
    }
  >;
};