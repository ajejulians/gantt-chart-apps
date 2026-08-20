# Rebuild Timeline Visualizer (React + Express) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun ulang Timeline Visualizer menjadi arsitektur client-server (React + Express) dengan penambahan fitur upload file CSV secara stateless.

**Architecture:** 
- Monorepo sederhana dengan folder `backend` (Express) dan `frontend` (React + Vite). 
- Backend akan menyediakan endpoint `POST /api/upload` (menggunakan `multer` & `csv-parser`) untuk membaca file dan mengembalikan JSON.
- Frontend akan menggunakan TailwindCSS untuk styling, dan React state (Context/Zustand) untuk mengelola data task secara lokal di browser.

**Tech Stack:** Node.js, Express, multer, csv-parser, React, Vite, TailwindCSS, html2canvas (untuk React)

## Global Constraints
- **Stateless Backend:** Backend HANYA menerima file, mem-parsing, dan merespons dengan JSON. Tidak ada database.
- **Port Setup:** Backend berjalan di port `3001`, Frontend (Vite) berjalan di port `3000`. Setup proxy di Vite agar `/api` mengarah ke `http://localhost:3001`.
- Gunakan TypeScript di Frontend (Vite TS) untuk keamanan tipe data task.

---

### Task 1: Scaffolding Monorepo & Backend Express

**Files:**
- Create: `backend/package.json`
- Create: `backend/server.js`
- Create: `backend/routes/upload.js`

**Interfaces:**
- Produces: API Endpoint `POST /api/upload` yang menerima file form-data `file` (CSV).

- [ ] **Step 1: Inisialisasi folder backend dan install dependencies**
  ```bash
  mkdir -p backend/routes
  cd backend
  npm init -y
  npm install express cors multer csv-parser
  npm install --save-dev nodemon
  ```

- [ ] **Step 2: Buat `backend/server.js`**
  ```javascript
  const express = require('express');
  const cors = require('cors');
  const uploadRoutes = require('./routes/upload');

  const app = express();
  const PORT = process.env.PORT || 3001;

  app.use(cors());
  app.use(express.json());

  app.use('/api/upload', uploadRoutes);

  app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
  });
  ```

- [ ] **Step 3: Buat `backend/routes/upload.js` dengan multer & csv-parser**
  ```javascript
  const express = require('express');
  const multer = require('multer');
  const csv = require('csv-parser');
  const fs = require('fs');
  const router = express.Router();

  const upload = multer({ dest: 'uploads/' });

  router.post('/', upload.single('file'), (req, res) => {
      if (!req.file) {
          return res.status(400).json({ error: 'No file uploaded' });
      }

      const results = [];
      fs.createReadStream(req.file.path)
          .pipe(csv())
          .on('data', (data) => results.push(data))
          .on('end', () => {
              // Hapus file setelah parsing selesai agar stateless
              fs.unlinkSync(req.file.path);
              res.json({ tasks: results });
          })
          .on('error', (error) => {
              res.status(500).json({ error: 'Failed to parse CSV' });
          });
  });

  module.exports = router;
  ```

- [ ] **Step 4: Commit**
  ```bash
  git add backend/
  git commit -m "feat(backend): setup express server and csv upload endpoint"
  ```

---

### Task 2: Scaffolding Frontend React (Vite + Tailwind)

**Files:**
- Create: `frontend/` (via Vite scaffolding)
- Modify: `frontend/vite.config.ts`

**Interfaces:**
- Produces: Base React App running on port 3000 dengan proxy ke backend.

- [ ] **Step 1: Scaffold Vite React TS**
  ```bash
  # Lakukan di root project
  npm create vite@latest frontend -- --template react-ts
  cd frontend
  npm install
  npm install -D tailwindcss postcss autoprefixer
  npx tailwindcss init -p
  ```

- [ ] **Step 2: Setup Tailwind CSS**
  Ubah `frontend/tailwind.config.js`:
  ```javascript
  /** @type {import('tailwindcss').Config} */
  export default {
    content: [
      "./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {},
    },
    plugins: [],
  }
  ```
  Ubah `frontend/src/index.css`:
  ```css
  @tailwind base;
  @tailwind components;
  @tailwind utilities;
  ```

- [ ] **Step 3: Setup Vite Proxy**
  Ubah `frontend/vite.config.ts`:
  ```typescript
  import { defineConfig } from 'vite'
  import react from '@vitejs/plugin-react'

  export default defineConfig({
    plugins: [react()],
    server: {
      port: 3000,
      proxy: {
        '/api': {
          target: 'http://localhost:3001',
          changeOrigin: true
        }
      }
    }
  })
  ```

- [ ] **Step 4: Commit**
  ```bash
  git add frontend/
  git commit -m "feat(frontend): setup vite react-ts with tailwind and api proxy"
  ```

---

### Task 3: Build Upload Component & API Integration

**Files:**
- Create: `frontend/src/components/UploadCSV.tsx`
- Modify: `frontend/src/App.tsx`

**Interfaces:**
- Consumes: `POST /api/upload` endpoint.
- Produces: State `tasks` di level `App` yang diteruskan ke bawah.

- [ ] **Step 1: Buat UploadCSV Component**
  ```typescript
  // frontend/src/components/UploadCSV.tsx
  import React, { useState } from 'react';

  interface Props {
    onUploadSuccess: (tasks: any[]) => void;
  }

  export default function UploadCSV({ onUploadSuccess }: Props) {
    const [loading, setLoading] = useState(false);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!e.target.files || e.target.files.length === 0) return;
      
      setLoading(true);
      const formData = new FormData();
      formData.append('file', e.target.files[0]);

      try {
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await response.json();
        if (data.tasks) {
          onUploadSuccess(data.tasks);
        }
      } catch (error) {
        console.error('Upload error', error);
        alert('Upload failed');
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="p-4 border border-dashed border-gray-400 rounded bg-gray-50">
        <h2 className="text-lg font-semibold mb-2">Upload Project CSV</h2>
        <input type="file" accept=".csv" onChange={handleUpload} disabled={loading} />
        {loading && <p className="text-sm text-blue-500 mt-2">Uploading and parsing...</p>}
      </div>
    );
  }
  ```

- [ ] **Step 2: Gunakan di App.tsx**
  ```typescript
  // frontend/src/App.tsx
  import { useState } from 'react'
  import UploadCSV from './components/UploadCSV'
  import './index.css'

  function App() {
    const [tasks, setTasks] = useState<any[]>([])

    return (
      <div className="min-h-screen bg-slate-50 p-8">
        <header className="mb-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-slate-800">Smart PM Rebuild</h1>
        </header>
        
        {tasks.length === 0 ? (
          <UploadCSV onUploadSuccess={setTasks} />
        ) : (
          <div className="p-4 bg-white rounded shadow">
            <p>Loaded {tasks.length} tasks successfully. Gantt Chart will be rendered here.</p>
            <button onClick={() => setTasks([])} className="mt-4 px-4 py-2 bg-red-500 text-white rounded">Reset</button>
          </div>
        )}
      </div>
    )
  }

  export default App
  ```

- [ ] **Step 3: Commit**
  ```bash
  git add frontend/
  git commit -m "feat(frontend): implement CSV upload component and state handling"
  ```

---

### Task 4: TypeScript Task Model & dateUtils

**Files:**
- Create: `frontend/src/types/task.ts`
- Create: `frontend/src/utils/dateUtils.ts`
- Create: `frontend/src/store/taskStore.ts`

**Interfaces:**
- Produces: `Task` interface consumed by all components; `dateUtils` functions consumed by bar positioning and drag handlers; Zustand `taskStore` consumed by GanttChart, TaskRow, modals, and export utilities.

- [ ] **Step 1: Create `frontend/src/types/task.ts`**
  ```typescript
  export interface Marker {
    id: string;
    type: 'milestone' | 'sprint-boundary' | 'note';
    label: string;
  }

  export interface Task {
    id: string;
    name: string;
    startDate: string; // YYYY-MM-DD
    endDate: string;   // YYYY-MM-DD
    color?: string;
    markers?: Marker[];
  }
  ```

- [ ] **Step 2: Create `frontend/src/utils/dateUtils.ts`**
  - Implement `daysBetween(a: Date, b: Date): number` — returns `b - a` in whole days.
  - Implement `addDays(date: Date, days: number): Date` — returns a new Date.
  - Implement `isWeekend(date: Date): boolean` — true if Saturday or Sunday.
  - Implement `isHoliday(date: Date): boolean` — hardcode the 2026 Indonesian public holiday list as an array of `'YYYY-MM-DD'` strings; return true if `formatDate(date)` is in the list. Holiday list to include at minimum: New Year (Jan 1), Isra Mi'raj (Jan 27), Tahun Baru Imlek (Jan 29), Nyepi (Mar 19), Idul Fitri (Mar 31–Apr 1), Wafat Isa Almasih (Apr 3), Hari Buruh (May 1), Kenaikan Isa Almasih (May 14), Hari Raya Waisak (May 23), Hari Lahir Pancasila (Jun 1), Idul Adha (Jun 17), Tahun Baru Islam (Jul 7), HUT RI (Aug 17), Maulid Nabi (Sep 15), Natal (Dec 25).
  - Implement `snapToWorkday(date: Date, direction: 'forward' | 'backward'): Date` — if `isWeekend(date) || isHoliday(date)`, recurse by adding +1 (forward) or -1 (backward) day until a workday is found.
  - Implement `formatDate(date: Date): string` — returns `YYYY-MM-DD`.

- [ ] **Step 3: Install Zustand**
  ```bash
  cd frontend && npm install zustand
  ```

- [ ] **Step 4: Create `frontend/src/store/taskStore.ts`**
  ```typescript
  import { create } from 'zustand';
  import { Task, Marker } from '../types/task';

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
  ```

- [ ] **Step 5: Update `frontend/src/App.tsx`** — replace local `useState<any[]>` tasks with `useTaskStore`. Pass `store.setTasks` to `UploadCSV.onUploadSuccess`.

- [ ] **Final Step: Commit**
  ```bash
  git add frontend/src/types/ frontend/src/utils/dateUtils.ts frontend/src/store/taskStore.ts frontend/src/App.tsx
  git commit -m "feat(frontend): add Task type, dateUtils (holiday-aware), and Zustand taskStore"
  ```

---

### Task 5: Gantt Chart Grid & Calendar Renderer

**Files:**
- Create: `frontend/src/components/GanttChart.tsx`
- Create: `frontend/src/components/GanttHeader.tsx`
- Create: `frontend/src/components/TaskRow.tsx`
- Modify: `frontend/src/App.tsx`

**Interfaces:**
- Consumes: `useTaskStore` (tasks array); `dateUtils.daysBetween`, `dateUtils.formatDate`, `dateUtils.addDays`.
- Produces: Visual Gantt grid consumed by user; `GanttChart` DOM ref consumed by Task 12 (PNG export).

- [ ] **Step 1: Create `frontend/src/components/GanttHeader.tsx`**
  - Props: `startDate: Date`, `totalDays: number`, `dayWidth: number` (constant: 40px).
  - Render a two-row header: top row groups days by month (colspan = days in that month within range), bottom row shows day numbers.
  - Use `dateUtils.addDays` to iterate days.

- [ ] **Step 2: Create `frontend/src/components/TaskRow.tsx`**
  - Props: `task: Task`, `startDate: Date`, `dayWidth: number`.
  - Render a row with: a fixed-width left label column (task name) and a relative-positioned timeline area.
  - Inside the timeline area, render the task bar as an absolutely positioned `div` with:
    - `left = daysBetween(startDate, taskStart) * dayWidth` px
    - `width = daysBetween(taskStart, taskEnd) * dayWidth` px
    - Background color from `task.color` (default: `#3b82f6`).
  - Render `MarkerBadge` components inside the bar for each marker (stub — implemented fully in Task 8).

- [ ] **Step 3: Create `frontend/src/components/GanttChart.tsx`**
  - Read tasks from `useTaskStore`.
  - Calculate `projectStart`: `min(tasks.map(t => new Date(t.startDate)))` minus 2-day buffer.
  - Calculate `projectEnd`: `max(tasks.map(t => new Date(t.endDate)))` plus 5-day buffer.
  - Calculate `totalDays = daysBetween(projectStart, projectEnd)`.
  - Render `GanttHeader` then one `TaskRow` per task inside a horizontally-scrollable container.
  - Attach a forwarded `ref` to the outermost wrapper div (needed for html2canvas in Task 12).

- [ ] **Step 4: Modify `frontend/src/App.tsx`**
  - Import `GanttChart`. When `tasks.length > 0`, render `<GanttChart />` below the header instead of the placeholder `<div>`.
  - Keep "Reset" button in header when tasks are loaded.

- [ ] **Final Step: Commit**
  ```bash
  git add frontend/src/components/GanttChart.tsx frontend/src/components/GanttHeader.tsx frontend/src/components/TaskRow.tsx frontend/src/App.tsx
  git commit -m "feat(frontend): render Gantt grid with calendar header and task bars"
  ```

---

### Task 6: Drag-drop Task Bar (Move + Resize)

**Files:**
- Modify: `frontend/src/components/TaskRow.tsx`

**Interfaces:**
- Consumes: `useTaskStore.updateTask`; `dateUtils.addDays`, `dateUtils.snapToWorkday`, `dateUtils.daysBetween`.
- Produces: Updated `task.startDate` / `task.endDate` in Zustand store on mouseup.

- [ ] **Step 1: Add drag state refs to `TaskRow`**
  - Use `useRef` for: `dragMode: 'move' | 'resize-left' | 'resize-right' | null`, `startX: number`, `originalStart: Date`, `originalEnd: Date`.

- [ ] **Step 2: Add resize handles to the task bar**
  - Left handle: `<div>` with `position: absolute; left: 0; width: 8px; cursor: ew-resize` — `onMouseDown` sets `dragMode = 'resize-left'`.
  - Right handle: same at `right: 0` — `onMouseDown` sets `dragMode = 'resize-right'`.
  - Bar body (between handles): `onMouseDown` sets `dragMode = 'move'`.

- [ ] **Step 3: Register window-level listeners on mousedown**
  ```typescript
  const onMouseMove = (e: MouseEvent) => {
    if (!dragMode.current) return;
    const deltaDays = Math.round((e.clientX - startX.current) / dayWidth);
    if (dragMode.current === 'move') {
      // update visual position only (local state) for performance
    } else if (dragMode.current === 'resize-left') {
      // shrink/expand from left
    } else {
      // shrink/expand from right
    }
  };
  const onMouseUp = () => {
    // snap dates via snapToWorkday, call updateTask, reset dragMode
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
  };
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
  ```

- [ ] **Step 4: Multi-select delta application** — if `task.id` is in `selectedTaskIds`, apply the same `deltaDays` to all selected tasks via `updateTask` in the `onMouseUp` handler (preparation for Task 10; single-task drag works independently).

- [ ] **Step 5: Snap on mouseup** — call `snapToWorkday(newStart, 'forward')` and `snapToWorkday(newEnd, 'backward')`, validate `newEnd >= newStart`, then call `updateTask`.

- [ ] **Final Step: Commit**
  ```bash
  git add frontend/src/components/TaskRow.tsx
  git commit -m "feat(frontend): implement drag-move and resize-left/right on Gantt bars with workday snapping"
  ```

---

### Task 7: Row Reorder Drag-drop

**Files:**
- Create: `frontend/src/components/SortableTaskRow.tsx`
- Modify: `frontend/src/components/GanttChart.tsx`

**Interfaces:**
- Consumes: `@dnd-kit/sortable` `useSortable`; `useTaskStore.reorderTasks`, `useTaskStore.tasks`.
- Produces: Reordered `tasks` array in Zustand store on drag end.

- [ ] **Step 1: Install dnd-kit**
  ```bash
  cd frontend && npm install @dnd-kit/core @dnd-kit/sortable
  ```

- [ ] **Step 2: Create `frontend/src/components/SortableTaskRow.tsx`**
  ```typescript
  import { useSortable } from '@dnd-kit/sortable';
  import { CSS } from '@dnd-kit/utilities';
  import TaskRow from './TaskRow';
  import { Task } from '../types/task';

  interface Props {
    task: Task;
    startDate: Date;
    dayWidth: number;
  }

  export default function SortableTaskRow({ task, startDate, dayWidth }: Props) {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id });
    const style = { transform: CSS.Transform.toString(transform), transition };
    return (
      <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
        <TaskRow task={task} startDate={startDate} dayWidth={dayWidth} />
      </div>
    );
  }
  ```

- [ ] **Step 3: Modify `frontend/src/components/GanttChart.tsx`**
  - Wrap task list in `<DndContext onDragEnd={handleDragEnd}>` and `<SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>`.
  - Replace `<TaskRow>` with `<SortableTaskRow>`.
  - Implement `handleDragEnd(event: DragEndEvent)`: find `fromIndex` and `toIndex` via `arrayMove` logic, call `reorderTasks(fromIndex, toIndex)`.

- [ ] **Final Step: Commit**
  ```bash
  git add frontend/src/components/SortableTaskRow.tsx frontend/src/components/GanttChart.tsx
  git commit -m "feat(frontend): row reorder via @dnd-kit/sortable with Zustand reorderTasks"
  ```

---

### Task 8: Custom Markers / Milestones

**Files:**
- Create: `frontend/src/components/MarkerBadge.tsx`
- Create: `frontend/src/components/MarkerModal.tsx`
- Modify: `frontend/src/components/TaskRow.tsx`

**Interfaces:**
- Consumes: `useTaskStore.addMarker`; `Task.markers` array; `Marker` type.
- Produces: Marker badges rendered inside task bars; MarkerModal for adding new markers.

- [ ] **Step 1: Create `frontend/src/components/MarkerBadge.tsx`**
  - Props: `marker: Marker`.
  - Render a small pill/badge inside the bar: icon or emoji per type (`milestone` = diamond, `sprint-boundary` = flag, `note` = circle), plus `marker.label` as tooltip (`title` attribute).
  - Color per type: milestone = amber, sprint-boundary = purple, note = gray.

- [ ] **Step 2: Create `frontend/src/components/MarkerModal.tsx`**
  - Props: `taskId: string`, `onClose: () => void`.
  - Local state: `type: Marker['type']`, `label: string`.
  - On submit: generate `id = crypto.randomUUID()`, call `useTaskStore.addMarker(taskId, { id, type, label })`, then `onClose()`.
  - Render as a centered modal overlay with TailwindCSS.

- [ ] **Step 3: Modify `frontend/src/components/TaskRow.tsx`**
  - Add `onContextMenu` handler to the task bar div: `e.preventDefault()`, set local state `showMarkerModal = true`.
  - Render `<MarkerModal taskId={task.id} onClose={() => setShowMarkerModal(false)} />` conditionally.
  - Render `{task.markers?.map(m => <MarkerBadge key={m.id} marker={m} />)}` inside the bar.

- [ ] **Final Step: Commit**
  ```bash
  git add frontend/src/components/MarkerBadge.tsx frontend/src/components/MarkerModal.tsx frontend/src/components/TaskRow.tsx
  git commit -m "feat(frontend): add custom markers/milestones with right-click MarkerModal"
  ```

---

### Task 9: Task Edit Modal

**Files:**
- Create: `frontend/src/components/TaskEditModal.tsx`
- Modify: `frontend/src/components/TaskRow.tsx`

**Interfaces:**
- Consumes: `useTaskStore.updateTask`, `useTaskStore.removeTask`, `useTaskStore.isAuthenticated`; `Task` object.
- Produces: Updated or deleted task in Zustand store; triggers PasswordModal (Task 13) if not authenticated.

- [ ] **Step 1: Create `frontend/src/components/TaskEditModal.tsx`**
  - Props: `task: Task`, `onClose: () => void`.
  - Local state: `name`, `startDate`, `endDate` pre-filled from `task`.
  - On save: validate `new Date(endDate) >= new Date(startDate)` — show inline error if invalid. Call `updateTask(task.id, { name, startDate, endDate })`, then `onClose()`.
  - On delete: call `removeTask(task.id)`, then `onClose()`.
  - Authentication gate: if `!isAuthenticated`, render `<PasswordModal onSuccess={() => setAuthenticated(true)} onCancel={onClose} />` instead of the form.

- [ ] **Step 2: Modify `frontend/src/components/TaskRow.tsx`**
  - Double-click on the task bar or label: set local state `showEditModal = true`.
  - Render `<TaskEditModal task={task} onClose={() => setShowEditModal(false)} />` conditionally.

- [ ] **Final Step: Commit**
  ```bash
  git add frontend/src/components/TaskEditModal.tsx frontend/src/components/TaskRow.tsx
  git commit -m "feat(frontend): task edit modal with name/date editing, delete, and auth gate"
  ```

---

### Task 10: Multi-select & Bulk Drag

**Files:**
- Modify: `frontend/src/components/TaskRow.tsx`
- Modify: `frontend/src/components/GanttChart.tsx`

**Interfaces:**
- Consumes: `useTaskStore.selectedTaskIds`, `useTaskStore.toggleSelect`, `useTaskStore.clearSelection`, `useTaskStore.updateTask`.
- Produces: Visual selection ring on selected bars; all selected tasks shifted by same delta on drag.

- [ ] **Step 1: Add shift-click selection to `TaskRow`**
  - On the task label `div`, add `onClick` handler: if `e.shiftKey`, call `toggleSelect(task.id)`; otherwise, call `clearSelection()`.
  - Apply a ring/outline CSS class (`ring-2 ring-blue-400`) to the task bar div when `selectedTaskIds.has(task.id)`.

- [ ] **Step 2: Update drag handler in `TaskRow` for multi-select bulk move**
  - In `onMouseUp` (from Task 6): if `selectedTaskIds.has(task.id)` and `selectedTaskIds.size > 1`, apply `deltaDays` to every task in `selectedTaskIds` via `updateTask`. Otherwise apply only to the dragged task.
  - Ensure resize operations (resize-left / resize-right) always apply only to the single dragged task regardless of selection.

- [ ] **Step 3: Add "Clear Selection" affordance**
  - In `GanttChart.tsx`, add a small "Deselect all" button visible only when `selectedTaskIds.size > 0`. Calls `clearSelection()`.

- [ ] **Final Step: Commit**
  ```bash
  git add frontend/src/components/TaskRow.tsx frontend/src/components/GanttChart.tsx
  git commit -m "feat(frontend): multi-select tasks with shift-click and bulk drag move"
  ```

---

### Task 11: Export CSV (Client-side)

**Files:**
- Create: `frontend/src/utils/exportCsv.ts`
- Modify: `frontend/src/App.tsx`

**Interfaces:**
- Consumes: `Task[]` from Zustand store.
- Produces: Browser file download of `gantt-export.csv`.

- [ ] **Step 1: Create `frontend/src/utils/exportCsv.ts`**
  ```typescript
  import { Task } from '../types/task';

  export function exportToCsv(tasks: Task[]): void {
    const header = 'id,name,startDate,endDate,color';
    const rows = tasks.map((t) =>
      [t.id, `"${t.name.replace(/"/g, '""')}"`, t.startDate, t.endDate, t.color ?? ''].join(',')
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gantt-export.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
  ```

- [ ] **Step 2: Modify `frontend/src/App.tsx`**
  - Import `exportToCsv` and `useTaskStore`.
  - Add "Export CSV" button to the header (visible when `tasks.length > 0`).
  - `onClick`: call `exportToCsv(tasks)`.

- [ ] **Final Step: Commit**
  ```bash
  git add frontend/src/utils/exportCsv.ts frontend/src/App.tsx
  git commit -m "feat(frontend): client-side CSV export from Zustand state"
  ```

---

### Task 12: Export PNG via html2canvas

**Files:**
- Create: `frontend/src/utils/exportPng.ts`
- Modify: `frontend/src/components/GanttChart.tsx`
- Modify: `frontend/src/App.tsx`

**Interfaces:**
- Consumes: `HTMLDivElement` ref pointing to GanttChart wrapper; `html2canvas` library.
- Produces: Browser file download of `gantt-export.png`.

- [ ] **Step 1: Install html2canvas**
  ```bash
  cd frontend && npm install html2canvas
  ```

- [ ] **Step 2: Create `frontend/src/utils/exportPng.ts`**
  ```typescript
  import html2canvas from 'html2canvas';

  export async function exportToPng(element: HTMLDivElement): Promise<void> {
    const canvas = await html2canvas(element, {
      useCORS: true,
      scale: 2, // 2x for higher resolution
    });
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gantt-export.png';
    a.click();
  }
  ```

- [ ] **Step 3: Modify `frontend/src/components/GanttChart.tsx`**
  - Accept a `ref` prop (use `forwardRef`) and attach it to the outermost wrapper `div`.

- [ ] **Step 4: Modify `frontend/src/App.tsx`**
  - Create `const ganttRef = useRef<HTMLDivElement>(null)` and pass it to `<GanttChart ref={ganttRef} />`.
  - Add "Export PNG" button to the header (visible when `tasks.length > 0`).
  - `onClick`: call `exportToPng(ganttRef.current!)`.

- [ ] **Final Step: Commit**
  ```bash
  git add frontend/src/utils/exportPng.ts frontend/src/components/GanttChart.tsx frontend/src/App.tsx
  git commit -m "feat(frontend): PNG export via html2canvas with 2x resolution"
  ```

---

### Task 13: Password Gate for Edits

**Files:**
- Create: `frontend/src/components/PasswordModal.tsx`
- Create: `frontend/.env.example`
- Modify: `frontend/src/components/TaskEditModal.tsx`
- Modify: `frontend/src/components/MarkerModal.tsx`

**Interfaces:**
- Consumes: `import.meta.env.VITE_EDIT_PASSWORD`; `useTaskStore.isAuthenticated`, `useTaskStore.setAuthenticated`.
- Produces: `isAuthenticated = true` in Zustand store on correct password; blocks edit/marker actions when unauthenticated.

- [ ] **Step 1: Create `frontend/.env.example`**
  ```
  VITE_EDIT_PASSWORD=yourpassword
  ```
  Document in a comment: copy to `.env` and set a real password before running.

- [ ] **Step 2: Create `frontend/src/components/PasswordModal.tsx`**
  ```typescript
  import { useState } from 'react';

  interface Props {
    onSuccess: () => void;
    onCancel: () => void;
  }

  export default function PasswordModal({ onSuccess, onCancel }: Props) {
    const [value, setValue] = useState('');
    const [error, setError] = useState(false);

    const handleSubmit = () => {
      if (value === import.meta.env.VITE_EDIT_PASSWORD) {
        onSuccess();
      } else {
        setError(true);
        setValue('');
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-80 shadow-xl">
          <h2 className="text-lg font-semibold mb-4">Enter Password to Edit</h2>
          <input
            type="password"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            className="w-full border rounded px-3 py-2 mb-2"
            autoFocus
          />
          {error && <p className="text-red-500 text-sm mb-2">Incorrect password.</p>}
          <div className="flex gap-2 justify-end mt-4">
            <button onClick={onCancel} className="px-4 py-2 rounded border">Cancel</button>
            <button onClick={handleSubmit} className="px-4 py-2 rounded bg-blue-600 text-white">Confirm</button>
          </div>
        </div>
      </div>
    );
  }
  ```

- [ ] **Step 3: Update `frontend/src/components/TaskEditModal.tsx`** — already scaffolded in Task 9 to check `isAuthenticated`. Verify the PasswordModal import and `setAuthenticated` call are wired correctly.

- [ ] **Step 4: Update `frontend/src/components/MarkerModal.tsx`**
  - At render time, read `isAuthenticated` from `useTaskStore`.
  - If `!isAuthenticated`, render `<PasswordModal onSuccess={() => setAuthenticated(true)} onCancel={onClose} />` in place of the form.

- [ ] **Final Step: Commit**
  ```bash
  git add frontend/src/components/PasswordModal.tsx frontend/.env.example frontend/src/components/TaskEditModal.tsx frontend/src/components/MarkerModal.tsx
  git commit -m "feat(frontend): static password gate via VITE_EDIT_PASSWORD for edit and marker actions"
  ```

---

### Task 14: Backend Tests

**Files:**
- Create: `backend/tests/upload.test.js`
- Modify: `backend/package.json`

**Interfaces:**
- Consumes: `POST /api/upload` endpoint (via supertest); real CSV buffer as request body.
- Produces: Test suite validating upload response shape, missing-file 400, and lenient malformed-CSV handling.

- [ ] **Step 1: Install test dependencies**
  ```bash
  cd backend && npm install --save-dev supertest jest
  ```

- [ ] **Step 2: Add test script to `backend/package.json`**
  ```json
  "scripts": {
    "test": "jest"
  }
  ```

- [ ] **Step 3: Create `backend/tests/upload.test.js`**
  ```javascript
  const request = require('supertest');
  const path = require('path');
  const { Readable } = require('stream');

  // Load app without calling listen
  const express = require('express');
  const cors = require('cors');
  const uploadRoutes = require('../routes/upload');

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/upload', uploadRoutes);

  describe('POST /api/upload', () => {
    it('returns tasks array for valid CSV', async () => {
      const csv = 'id,name,startDate,endDate\n1,Task A,2026-01-01,2026-01-10\n';
      const res = await request(app)
        .post('/api/upload')
        .attach('file', Buffer.from(csv), { filename: 'test.csv', contentType: 'text/csv' });
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('tasks');
      expect(Array.isArray(res.body.tasks)).toBe(true);
      expect(res.body.tasks[0]).toMatchObject({ id: '1', name: 'Task A' });
    });

    it('returns 400 when no file is uploaded', async () => {
      const res = await request(app).post('/api/upload');
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('returns tasks array (possibly empty) for malformed CSV', async () => {
      const csv = 'not,valid\n,,\n';
      const res = await request(app)
        .post('/api/upload')
        .attach('file', Buffer.from(csv), { filename: 'bad.csv', contentType: 'text/csv' });
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.tasks)).toBe(true);
    });
  });
  ```

- [ ] **Step 4: Run tests to verify**
  ```bash
  cd backend && npm test
  ```

- [ ] **Final Step: Commit**
  ```bash
  git add backend/tests/ backend/package.json
  git commit -m "test(backend): supertest suite for CSV upload endpoint (valid, missing file, malformed)"
  ```

---

### Task 15: Frontend Tests (React Testing Library)

**Files:**
- Create: `frontend/src/components/__tests__/UploadCSV.test.tsx`
- Create: `frontend/src/utils/__tests__/dateUtils.test.ts`
- Create: `frontend/src/utils/__tests__/exportCsv.test.ts`
- Modify: `frontend/package.json`

**Interfaces:**
- Consumes: `UploadCSV` component; `dateUtils` functions; `exportToCsv` utility; `vitest` + `jsdom` test environment.
- Produces: Test suite covering upload flow, date utility correctness, and CSV string format.

- [ ] **Step 1: Install frontend test dependencies**
  ```bash
  cd frontend && npm install --save-dev vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
  ```

- [ ] **Step 2: Configure Vitest in `frontend/vite.config.ts`**
  Add a `test` block:
  ```typescript
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.ts',
  }
  ```
  Create `frontend/src/setupTests.ts`:
  ```typescript
  import '@testing-library/jest-dom';
  ```

- [ ] **Step 3: Add test script to `frontend/package.json`**
  ```json
  "scripts": {
    "test": "vitest run"
  }
  ```

- [ ] **Step 4: Create `frontend/src/components/__tests__/UploadCSV.test.tsx`**
  ```typescript
  import { render, screen } from '@testing-library/react';
  import userEvent from '@testing-library/user-event';
  import { vi } from 'vitest';
  import UploadCSV from '../UploadCSV';

  describe('UploadCSV', () => {
    it('calls onUploadSuccess with tasks from API response', async () => {
      const mockTasks = [{ id: '1', name: 'Task A', startDate: '2026-01-01', endDate: '2026-01-10' }];
      global.fetch = vi.fn().mockResolvedValue({
        json: () => Promise.resolve({ tasks: mockTasks }),
      } as any);

      const onUploadSuccess = vi.fn();
      render(<UploadCSV onUploadSuccess={onUploadSuccess} />);

      const input = screen.getByRole('textbox', { hidden: true }) ?? document.querySelector('input[type="file"]')!;
      const file = new File(['id,name\n1,Task A\n'], 'test.csv', { type: 'text/csv' });
      await userEvent.upload(input as HTMLInputElement, file);

      expect(onUploadSuccess).toHaveBeenCalledWith(mockTasks);
    });
  });
  ```

- [ ] **Step 5: Create `frontend/src/utils/__tests__/dateUtils.test.ts`**
  ```typescript
  import { describe, it, expect } from 'vitest';
  import { isWeekend, isHoliday, snapToWorkday, daysBetween, formatDate } from '../dateUtils';

  describe('isWeekend', () => {
    it('returns true for Saturday', () => expect(isWeekend(new Date('2026-01-03'))).toBe(true));
    it('returns true for Sunday', () => expect(isWeekend(new Date('2026-01-04'))).toBe(true));
    it('returns false for Monday', () => expect(isWeekend(new Date('2026-01-05'))).toBe(false));
  });

  describe('isHoliday', () => {
    it('returns true for New Year 2026', () => expect(isHoliday(new Date('2026-01-01'))).toBe(true));
    it('returns true for HUT RI 2026', () => expect(isHoliday(new Date('2026-08-17'))).toBe(true));
    it('returns false for a regular workday', () => expect(isHoliday(new Date('2026-02-02'))).toBe(false));
  });

  describe('snapToWorkday', () => {
    it('snaps Saturday forward to Monday', () => {
      const result = snapToWorkday(new Date('2026-01-03'), 'forward');
      expect(formatDate(result)).toBe('2026-01-05');
    });
    it('returns same date if already a workday', () => {
      const result = snapToWorkday(new Date('2026-02-02'), 'forward');
      expect(formatDate(result)).toBe('2026-02-02');
    });
  });

  describe('daysBetween', () => {
    it('returns 9 for Jan 1 to Jan 10', () => {
      expect(daysBetween(new Date('2026-01-01'), new Date('2026-01-10'))).toBe(9);
    });
  });
  ```

- [ ] **Step 6: Create `frontend/src/utils/__tests__/exportCsv.test.ts`**
  ```typescript
  import { describe, it, expect, vi, beforeEach } from 'vitest';
  import { exportToCsv } from '../exportCsv';
  import { Task } from '../../types/task';

  describe('exportToCsv', () => {
    beforeEach(() => {
      // Mock browser APIs
      global.URL.createObjectURL = vi.fn(() => 'blob:mock');
      global.URL.revokeObjectURL = vi.fn();
      const mockAnchor = { href: '', download: '', click: vi.fn() };
      vi.spyOn(document, 'createElement').mockReturnValue(mockAnchor as any);
    });

    it('generates CSV with correct header and row', () => {
      const tasks: Task[] = [
        { id: '1', name: 'Task A', startDate: '2026-01-01', endDate: '2026-01-10', color: '#3b82f6' },
      ];
      exportToCsv(tasks);
      const blobCall = (global.Blob as any).mock?.calls?.[0]?.[0]?.[0] ?? '';
      expect(blobCall).toContain('id,name,startDate,endDate,color');
      expect(blobCall).toContain('1,"Task A",2026-01-01,2026-01-10,#3b82f6');
    });
  });
  ```

- [ ] **Step 7: Run all frontend tests**
  ```bash
  cd frontend && npm test
  ```

- [ ] **Final Step: Commit**
  ```bash
  git add frontend/src/components/__tests__/ frontend/src/utils/__tests__/ frontend/src/setupTests.ts frontend/package.json frontend/vite.config.ts
  git commit -m "test(frontend): vitest suite for UploadCSV, dateUtils, and exportCsv"
  ```
