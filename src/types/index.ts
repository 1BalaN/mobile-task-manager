export type TaskStatus = "pending" | "in_progress" | "completed" | "cancelled";

export type SortOption = "created_asc" | "created_desc" | "status";

export interface Task {
  id: string;
  title: string;
  description: string;
  dateTime: string;
  address: string;
  status: TaskStatus;
  createdAt: string;
}

export type CreateTaskPayload = Omit<Task, "id" | "status" | "createdAt">;

export type RootStackParamList = {
  TaskList: undefined;
  CreateTask: undefined;
  TaskDetail: { taskId: string };
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const STATUS_COLORS: Record<TaskStatus, { bg: string; text: string }> = {
  pending: { bg: "#FEF3C7", text: "#D97706" },
  in_progress: { bg: "#DBEAFE", text: "#2563EB" },
  completed: { bg: "#D1FAE5", text: "#059669" },
  cancelled: { bg: "#FEE2E2", text: "#DC2626" },
};

export const SORT_LABELS: Record<SortOption, string> = {
  created_asc: "Date Added ↑",
  created_desc: "Date Added ↓",
  status: "Status",
};
