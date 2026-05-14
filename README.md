# upstream-New

Full-stack starter: **Express** API in `backend/` and **React + Vite** in `frontend/`.

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- npm 9+ (bundled with Node)

## Setup

From this directory:

```bash
npm install
```

This installs root dev tools and workspace dependencies for `backend` and `frontend`.

## Development

Run API and UI together:

```bash
npm run dev
```

- **API:** [http://localhost:5000](http://localhost:5000) (configurable via `backend/.env`)
- **UI:** [http://localhost:5173](http://localhost:5173) (Vite default)

## Scripts

| Command        | Description                          |
|----------------|--------------------------------------|
| `npm run dev`  | Backend + frontend in watch mode     |
| `npm run build`| Production build for the frontend    |
| `npm run start`| Start the backend (production-style) |

## Project layout

```
upstream-New/
├── backend/          # Express API
├── frontend/         # React + Vite SPA
├── package.json      # workspaces + dev orchestration
└── README.md
```

Copy `backend/.env.example` to `backend/.env` and adjust values as needed. The repo ignores `backend/.env` so local secrets are not committed.

## Environment

Backend variables (see `backend/.env.example`):

- `PORT` — HTTP port for the API
- `NODE_ENV` — `development` | `production`
- `CORS_ORIGIN` — allowed browser origin (Vite dev server by default)
