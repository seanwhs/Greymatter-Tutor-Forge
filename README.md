# TutorForge 2

**The operating system for independent tutors and small tutoring teams.**

Run small-group classes (5–12 learners) with roster + waitlist, sessions, attendance, homework check-offs, parent portal magic links, and WhatsApp reminders — in one calm workspace.

## What’s new in v2

- **Full redesign** — sidebar navigation, dashboard with KPIs, modern Tailwind UI, dark mode
- **Proper routing** — React Router, deep links, dedicated pages for Classes / Calendar / Teams / Reminders
- **Class detail** — tabbed roster, sessions, homework, materials with seat progress bars
- **Parent portal** — polished public view for attendance, homework, materials
- **Architecture** — feature-based folders, shared design system, typed API client
- **Same backend** — Clerk auth, Neon Postgres + Drizzle, Vercel serverless functions

## Stack

| Layer | Tech |
|-------|------|
| Frontend | Vite · React 19 · React Router · TanStack Query · Tailwind CSS 4 · Lucide |
| Auth | Clerk |
| Database | Neon Postgres · Drizzle ORM |
| Forms | React Hook Form · Zod |
| Deploy | Vercel |

## Setup

```bash
cp .env.example .env   # fill Clerk + Neon pooled URL
npm install
npm run db:generate && npm run db:migrate
# optional: SEED_USER_ID=user_xxx npm run db:seed
npx vercel dev
```

Parent portal routes are public (`/api/parent/:token` and SPA path `/p/:token`). Keep `vercel.json` rewrite so deep links work.

## App structure

```
src/
  components/     # UI primitives + AppShell
  features/
    dashboard/    # KPI overview
    classes/      # List + detail (roster, sessions, homework, materials)
    sessions/     # Calendar across classes
    orgs/         # Multi-tutor teams
    reminders/    # WhatsApp + webhooks
    parent/       # Public parent portal
  lib/            # types, api client, utils
api/              # Vercel serverless routes
db/               # Drizzle schema + migrations
```

## Core concepts

- **Floor / cap** — Class opens when confirmed seats ≥ floor; caps at max. Waitlist auto-promotes.
- **Parent links** — Token-based magic links; no login required for parents.
- **Teams** — Organisations with invite codes; roles: owner · admin · tutor.
- **Reminders** — One-tap `wa.me` deep links; optional outbound webhooks.

## Licence

MIT
