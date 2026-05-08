import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { Task, TaskStatus, SortOption } from "../types";
import {
  getAllTasks,
  deleteTask as storageDelete,
  updateTask,
  seedDemoTasksIfNeeded,
} from "../storage/taskStorage";

interface UseTasksResult {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  changeStatus: (id: string, status: TaskStatus) => Promise<void>;
  getSorted: (option: SortOption) => Task[];
}

const STATUS_ORDER: Record<TaskStatus, number> = {
  pending: 0,
  in_progress: 1,
  completed: 2,
  cancelled: 3,
};

/**
 * Manages the tasks list for TaskListScreen.
 * Automatically reloads whenever the screen comes into focus.
 */
export const useTasks = (): UseTasksResult => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await seedDemoTasksIfNeeded();
      const data = await getAllTasks();
      setTasks(data);
    } catch (e) {
      setError("Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Loads initially and then every time the screen gains focus.
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const removeTask = useCallback(async (id: string) => {
    await storageDelete(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const changeStatus = useCallback(async (id: string, status: TaskStatus) => {
    await updateTask(id, { status });
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  }, []);

  const getSorted = useCallback(
    (option: SortOption): Task[] => {
      const copy = [...tasks];
      switch (option) {
        case "created_asc":
          return copy.sort(
            (a, b) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
          );
        case "created_desc":
          return copy.sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );
        case "status":
          return copy.sort(
            (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status],
          );
        default:
          return copy;
      }
    },
    [tasks],
  );

  return { tasks, loading, error, reload, removeTask, changeStatus, getSorted };
};
