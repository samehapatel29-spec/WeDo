<<<<<<< HEAD
# WeDo
A collaborative to-do list web app that brings friends, couples, families, and teams together to organize tasks, manage shared responsibilities, and get things done.
=======
# WeDo ✨

A modern, minimal, Gen-Z-inspired collaborative To-Do List web app built with React, Vite, Tailwind CSS, Express, and real-time Server-Sent Events (SSE).

## Features

- **User Signup / Login / Profile** — Secure scrypt password hashing, persistent sessions, customizable emoji avatars and pastel accent themes, plus one-click Demo Squad login.
- **Multiple Groups** — Create and manage separate spaces for Friends, Roommates, Couples, Family, Travel, Study, Fitness, or custom projects.
- **Shareable Invite Links** — Every group gets a unique `/invite/<code>` link with copy, native mobile share, link pause/resume, and regeneration.
- **Task Management** — Quick-add inline tasks or full task editor with title, description, priority (`Chill`, `Soon`, `Urgent`), deadline + time, assignee, tags, search, filtering, and sorting.
- **Real-Time Collaboration** — Live Server-Sent Events push task creation, edits, completions, emoji reactions, member joins, and activity updates instantaneously across tabs and users.
- **Personal Dashboard** — Time-of-day greeting, today/active/completed metrics, themed group progress cards, cross-group "My assigned tasks" list, and live squad pulse.
- **Member Management & Activity Tracking** — Owner/Admin/Member roles, completion counts, member removal/leave controls, and real-time activity feeds per group and globally.
- **Undo & Micro-Interactions** — Satisfying completion check pop + confetti burst, emoji reactions on tasks, live toasts, undo delete, and mobile-first floating pill navigation.

## Getting Started

```bash
npm install
npm run build
npm start
```

Open [http://localhost:3001](http://localhost:3001).

For live frontend + backend development:

```bash
npm run dev:full
```

### Demo Accounts (Password: `demo1234`)

- `maya@wedo.app` (Maya Lin 🌸)
- `leo@wedo.app` (Leo Rivera 🎧)
- `chloe@wedo.app` (Chloe Park 🍵)
- `sam@wedo.app` (Sam Patel 🪩)

Open two browser tabs signed in as Maya and Leo to see real-time updates in action!

## Data Storage

Data is stored locally in `data/wedo.json` with atomic writes (auto-seeded on first startup).
>>>>>>> b6080ba (Initial commit - WeDo)
