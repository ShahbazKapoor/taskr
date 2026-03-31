# Taskr — Advanced Todo App

Portfolio-grade task manager built with React + Vite.  
No backend. No Redux. Just clean architecture.

## Tech Stack

- **React 18** — UI
- **Vite** — Build tool
- **@dnd-kit** — Drag & drop
- **uuid** — Unique IDs
- **localStorage** — Persistence (custom hook)

## Features

### Core
- ✅ Add / Edit / Delete tasks
- ✅ Mark complete with animated checkbox
- ✅ Due date picker with smart labels (Today, Tomorrow, overdue)
- ✅ Priority: High / Medium / Low with color coding
- ✅ Filter: All / Active / Completed
- ✅ Full-text search
- ✅ localStorage persistence with cross-tab sync

### Advanced
- ✅ Drag & drop reordering (@dnd-kit)
- ✅ Sort by: Manual / Priority / Due Date / Newest
- ✅ Dark / Light mode toggle (persisted)
- ✅ Progress bar
- ✅ Overdue detection
- ✅ Clear completed tasks

## Architecture

```
src/
 ├── components/
 │     ├── TodoForm.jsx     # Add new tasks
 │     ├── TodoList.jsx     # DnD context + list render
 │     ├── TodoItem.jsx     # Single task (edit, delete, drag)
 │     └── FilterBar.jsx    # Search, filter tabs, sort
 │
 ├── hooks/
 │     └── useLocalStorage.js   # Custom hook with cross-tab sync
 │
 ├── context/
 │     └── TodoContext.jsx  # Central state + all actions
 │
 ├── styles/
 │     └── global.css       # Design system (CSS variables)
 │
 ├── App.jsx                # Layout + Header + ProgressBar
 └── main.jsx               # Entry point
```

## Data Structure

```js
{
  id: "uuid-v4",
  title: "Finish React project",
  completed: false,
  priority: "high",      // high | medium | low
  dueDate: "2026-02-28", // ISO date string or ""
  createdAt: 1708900000  // Unix timestamp
}
```

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173
