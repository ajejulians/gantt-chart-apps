import { create } from 'zustand';
import type { Task, Marker } from '../types/task';

interface TaskStore {
  tasks: Task[];
  selectedTaskIds: Set<string>;
  isAuthenticated: boolean;
  setTasks: (tasks: Task[]) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  addTask: (task: Task) => void;
  removeTask: (id: string) => void;
  addMarker: (taskId: string, marker: Marker) => void;
  removeMarker: (taskId: string, markerId: string) => void;
  reorderTasks: (fromIndex: number, toIndex: number) => void;
  resetTasks: () => void;
  toggleSelect: (id: string) => void;
  clearSelection: () => void;
  setAuthenticated: (value: boolean) => void;
}

export const useTaskStore = create<TaskStore>((set) => ({
  tasks: [],
  selectedTaskIds: new Set(),
  isAuthenticated: false,
  setTasks: (tasks) => set({ tasks }),
  updateTask: (id, updates) =>
    set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)) })),
  addTask: (task) => set((s) => ({ tasks: [...s.tasks, task] })),
  removeTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
  addMarker: (taskId, marker) =>
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId ? { ...t, markers: [...(t.markers ?? []), marker] } : t
      ),
    })),
  removeMarker: (taskId, markerId) =>
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? { ...t, markers: (t.markers ?? []).filter((m) => m.id !== markerId) }
          : t
      ),
    })),
  reorderTasks: (fromIndex, toIndex) =>
    set((s) => {
      const tasks = [...s.tasks];
      const [moved] = tasks.splice(fromIndex, 1);
      tasks.splice(toIndex, 0, moved);
      return { tasks };
    }),
  resetTasks: () => set({ tasks: [], selectedTaskIds: new Set() }),
  toggleSelect: (id) =>
    set((s) => {
      const next = new Set(s.selectedTaskIds);
      next.has(id) ? next.delete(id) : next.add(id);
      return { selectedTaskIds: next };
    }),
  clearSelection: () => set({ selectedTaskIds: new Set() }),
  setAuthenticated: (value) => set({ isAuthenticated: value }),
}));
