# Deploy

## Neon

Create a free project near your users (Singapore recommended). Copy the **pooled** connection string (`-pooler`, `?sslmode=require`).

After schema changes:

```bash
npm run db:generate
npm run db:migrate
```

Or for quick iteration: `npm run db:push`.

Use separate Neon branches for Production vs Preview.

**Schema now includes:** organisations, org_members, homework, homework_completions, parent_links, webhook_endpoints, reminder_log — plus expanded cohorts/learners.

## Clerk

Create an application, enable sign-in methods, copy both keys.

- Development keys work on localhost and Vercel previews.
- Production needs a custom domain (not `*.vercel.app`) with Clerk’s DNS records.

Parent portal (`/p/:token`) is **public** and does not use Clerk.

## Local

1. `npm install`
2. Fill `.env` from `.env.example`
3. `npm run db:generate && npm run db:migrate`
4. Optional: `SEED_USER_ID=... npm run db:seed`
5. `npx vercel dev` (plain `npm run dev` does not serve `/api`)

## Vercel

1. Push to GitHub, import the repo.
2. Framework: Vite. Build: `npm run build`. Output: `dist`.
3. Env vars (Production / Preview / Development):
   - `VITE_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `DATABASE_URL`
4. Redeploy after env changes.

Hobby is limited to non-commercial use.

## Smoke test

- Health, sign-in/out
- Create class with org attachment
- Create org, join with invite code from second account
- Add 11 learners → waitlist; remove → promote
- Assign homework; cycle check-off statuses
- Generate parent link; open `/p/<token>` in private window
- WhatsApp reminder link opens wa.me with message
- Add webhook endpoint; trigger class open
- Archive / unarchive / delete

## Troubleshooting

- Peer conflicts: `npm install --legacy-peer-deps`
- 401: mixed Clerk instances or clock skew
- Parent link 404: expired or revoked; regenerate from roster
- Webhook failures: check URL + secret; see reminder_log in DB
- Schema mismatch: run migrations on the target Neon branch
