# TutorForge

Run small classes that actually fill — seats, sessions, homework, and parent updates in one place.

## What's new in this build

- **Improved landing page** — stronger hero, feature cards, bottom CTA
- **Logo always links home** (`/`) on landing and inside the app
- **Day / night toggle** — sun/moon button on landing + app shell (persists via `localStorage` key `tf-theme`)

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4
- Clerk auth
- React Router + TanStack Query
- Vercel serverless API (`/api/*`)
- Neon Postgres

## Setup

```bash
cp .env.example .env
# fill VITE_CLERK_PUBLISHABLE_KEY, CLERK_SECRET_KEY, DATABASE_URL

npm install
npm run dev
```

### Neon tables

Paste the SQL from `db/schema.sql` into the Neon SQL Editor (or run the migrations in `db/migrations/`).

### Deploy (Vercel)

1. Set env vars: `VITE_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `DATABASE_URL` (pooled Neon string).
2. Deploy. `vercel.json` rewrites SPA routes to `index.html`.

## Routes

| Path | Description |
|------|-------------|
| `/` | Landing (signed-out) → redirects to `/app` when signed in |
| `/app` | Dashboard |
| `/app/classes` | Cohort list |
| `/app/classes/:id` | Cohort detail |
| `/app/calendar` | Sessions |
| `/app/orgs` | Teams / orgs |
| `/app/reminders` | Reminder log |
| `/p/:token` | Public parent portal |

## Note on app pages

Dashboard, Classes, etc. are functional shells wired to the same routes as production. Hook them to the existing `/api/cohorts`, `/api/orgs`, etc. endpoints (already included under `api/`) to restore full data.
