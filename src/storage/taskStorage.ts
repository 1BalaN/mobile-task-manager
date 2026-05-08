import AsyncStorage from "@react-native-async-storage/async-storage";
import { Task, CreateTaskPayload } from "../types";

const STORAGE_KEY = "@task_manager:tasks";
const DEMO_SEED_KEY = "@task_manager:demo_seeded";

const generateId = (): string =>
  `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;

export const getAllTasks = async (): Promise<Task[]> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Task[]) : [];
  } catch (error) {
    console.warn("[taskStorage] getAllTasks error:", error);
    return [];
  }
};

const persistTasks = async (tasks: Task[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn("[taskStorage] persistTasks error:", error);
    throw new Error("Failed to save tasks. Please try again.");
  }
};

export const createTask = async (payload: CreateTaskPayload): Promise<Task> => {
  const newTask: Task = {
    ...payload,
    id: generateId(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  const tasks = await getAllTasks();
  await persistTasks([newTask, ...tasks]);
  return newTask;
};

export const getTaskById = async (id: string): Promise<Task | null> => {
  const tasks = await getAllTasks();
  return tasks.find((t) => t.id === id) ?? null;
};

export const updateTask = async (
  id: string,
  changes: Partial<Omit<Task, "id" | "createdAt">>,
): Promise<Task | null> => {
  const tasks = await getAllTasks();
  let updated: Task | null = null;

  const next = tasks.map((t) => {
    if (t.id === id) {
      updated = { ...t, ...changes };
      return updated;
    }
    return t;
  });

  if (!updated) return null;
  await persistTasks(next);
  return updated;
};

export const deleteTask = async (id: string): Promise<void> => {
  const tasks = await getAllTasks();
  await persistTasks(tasks.filter((t) => t.id !== id));
};

export const seedDemoTasksIfNeeded = async (): Promise<void> => {
  try {
    const [existingTasks, seededFlag] = await Promise.all([
      getAllTasks(),
      AsyncStorage.getItem(DEMO_SEED_KEY),
    ]);

    if (existingTasks.length > 0 || seededFlag === "1") {
      return;
    }

    const now = Date.now();
    const demoTasks: Task[] = [
      {
        id: generateId(),
        title: "Inspect office AC unit",
        description: "Routine maintenance and filter replacement.",
        dateTime: new Date(now + 2 * 60 * 60 * 1000).toISOString(),
        address: "45 Lincoln Ave, Block B",
        status: "pending",
        createdAt: new Date(now - 90 * 60 * 1000).toISOString(),
      },
      {
        id: generateId(),
        title: "Network switch diagnostics",
        description: "Check uplink instability reported by admin.",
        dateTime: new Date(now + 5 * 60 * 60 * 1000).toISOString(),
        address: "12 River St, IT room",
        status: "in_progress",
        createdAt: new Date(now - 60 * 60 * 1000).toISOString(),
      },
      {
        id: generateId(),
        title: "Water pump replacement",
        description: "Install spare pump and run pressure test.",
        dateTime: new Date(now - 4 * 60 * 60 * 1000).toISOString(),
        address: "North facility, Sector 3",
        status: "completed",
        createdAt: new Date(now - 30 * 60 * 1000).toISOString(),
      },
      {
        id: generateId(),
        title: "Cable routing estimate",
        description: "Client requested estimate moved to next week.",
        dateTime: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
        address: "88 Garden Rd",
        status: "cancelled",
        createdAt: new Date(now - 10 * 60 * 1000).toISOString(),
      },
    ];

    await persistTasks(demoTasks);
    await AsyncStorage.setItem(DEMO_SEED_KEY, "1");
  } catch (error) {
    console.warn("[taskStorage] seedDemoTasksIfNeeded error:", error);
  }
};
