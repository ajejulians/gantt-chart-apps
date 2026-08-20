# Spec: Rebuild Timeline Visualizer (React + Express)

## Problem Statement
The current Timeline Visualizer is a monolithic, single-file HTML application containing dense inline CSS and JavaScript. This architecture makes it difficult to scale, maintain, and integrate modern development practices. Furthermore, the application relies on statically defined CSV files located on the server, forcing users to manually swap files to view different projects rather than uploading their own data.

## Solution
Rebuild the Timeline Visualizer 1-to-1 using a modern tech stack: React for the frontend and Express (Node.js) for the backend. 
The core addition to the 1-to-1 functionality is a file upload mechanism, allowing users to upload their own CSV files via the UI. The Express backend will parse these files, and the React frontend will render the interactive Gantt chart based on the provided data.

## User Stories
1. As a project manager, I want to upload my own CSV file, so that I can visualize my specific project's timeline without modifying server files.
2. As a project manager, I want to view a visual Gantt chart rendered from the uploaded CSV, so that I can easily track task durations and dependencies.
3. As a project manager, I want to drag and drop tasks on the timeline to change their start and end dates, so that I can dynamically adjust the schedule.
4. As a project manager, I want to resize the task bars from the left or right, so that I can increase or decrease the duration of a task.
5. As a project manager, I want to reorder tasks by dragging their rows up or down, so that I can organize the task list logically.
6. As a project manager, I want to add custom markers (e.g., milestones, sprint boundaries) to specific tasks, so that I can highlight important events.
7. As a project manager, I want to edit the name, start date, and end date of a task via a modal, so that I can make precise adjustments.
8. As a project manager, I want to select multiple tasks and drag them together, so that I can move entire phases or dependent tasks at once.
9. As a project manager, I want to export the modified timeline back to a CSV file, so that I can save my adjustments and share them with the team.
10. As a project manager, I want to export the entire Gantt chart view as a high-quality PNG image (auto-zoomed to fit), so that I can include it in presentations or reports.
11. As a project manager, I want the system to automatically snap task dates to valid workdays (skipping weekends and configured holidays), so that the timeline reflects realistic working schedules.
12. As a project manager, I want the system to prompt for a password before allowing edits or deletions, so that accidental modifications are prevented.

## Implementation Decisions
- **Architecture:** Client-Server model.
  - **Frontend:** React (Vite/Next.js setup recommended for speed). State management for tasks, drag-and-drop operations, and markers will be handled via React Context or robust local state (e.g., Zustand).
  - **Backend:** Express.js. Exposes REST API endpoints.
- **API Boundary (Seams):**
  - `POST /api/upload`: Accepts a CSV file via `multipart/form-data`, parses it, and returns a structured JSON array of tasks.
  - State manipulation (drag, resize, marker addition) will primarily happen entirely in the Frontend's memory to maintain the fluid, immediate feedback loop of the original app. 
  - The "Export CSV" feature will be generated client-side from the current React state to avoid unnecessary roundtrips.
- **Drag and Drop:** Will likely utilize a modern React library (like `@dnd-kit/core` or `react-beautiful-dnd` for row reordering) and custom mouse event handlers for the granular timeline bar resizing/dragging.
- **Image Export:** `html2canvas` will be retained and ported into a React utility function.
- **Styling:** CSS Modules or Tailwind CSS to replace the massive inline `<style>` block, ensuring scoped and maintainable styling.

## Testing Decisions
- **Testing Seam:** The primary testing seam is the API boundary and the frontend state reducer.
- **Backend Tests:** Route tests for the CSV upload endpoint (e.g., using `supertest`). Validating that a given CSV string correctly parses into the expected JSON shape, properly handling edge cases like embedded commas and quotes.
- **Frontend Tests:** Component tests (e.g., using React Testing Library) simulating user interactions:
  - Uploading a mock file.
  - Asserting the Gantt bars render at the correct calculated positions.
  - Firing mouse events on a task bar and verifying the local state updates its start/end dates correctly.

## Out of Scope
- Persistent database storage (e.g., saving uploaded projects to PostgreSQL/MongoDB). The scope remains a stateless parser: upload file -> visualize in browser memory -> export modified file.
- Real-time collaboration (WebSockets).
- Multi-user authentication (beyond the simple static client-side password prompt that currently exists).

## Further Notes
- The logic for skipping weekends and specific Indonesian holidays (2026) must be carefully extracted from the current monolithic file into a reusable utility module (`dateUtils.ts/js`) shared or used by the React frontend.
