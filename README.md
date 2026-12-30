# PulseBoard

A self-hosted issue & release tracker for small teams. Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Prisma + SQLite, and TanStack Query — dark-first bento UI, command palette, keyboard shortcuts, optimistic updates, and cookie-session auth.

## Quick start

```bash
npm install
cp .env.example .env          # PowerShell: Copy-Item .env.example .env
npx prisma migrate deploy
npm run seed
npm run dev
```

Open http://localhost:3000. A demo workspace is seeded:

- **Email:** `demo@pulseboard.dev`
- **Password:** `demo1234`

No Docker, no external services — data lives in a local SQLite file.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | SQLite connection string, e.g. `file:./dev.db` (relative to `prisma/`). |
| `SESSION_SECRET` | Yes | Encryption key for the iron-session cookie. Must be at least 32 characters. |
| `NEXT_PUBLIC_APP_URL` | No | Public base URL of the app (defaults to `http://localhost:3000`). |

Copy `.env.example` to `.env` and replace `SESSION_SECRET` before deploying.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server. |
| `npm run build` | Production build. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint. |
| `npm run seed` | Idempotently seed the demo user, projects, labels, and 6 sample items. |
| `npx prisma migrate dev` | Create/apply migrations during schema work. |
| `npx prisma generate` | Regenerate the Prisma client (also runs on `postinstall`). |

## Features

- **Auth:** email + password registration/login, Argon2id password hashing, encrypted `pulseboard-session` cookie (HttpOnly, SameSite=Lax, 30-day expiry, Secure in production), in-memory login rate limiting, and a Next.js `proxy.ts` gateway.
- **Workspace items:** issues, bugs, features, tasks, and releases with status, priority, type, assignee, project, labels, and due date.
- **Dashboard:** stat cards, status distribution, priority/type breakdowns, server-backed search, scope tabs (All / Assigned to me / Reported by me / Team), status/priority/type filters, and pagination — all driven by URL search params so views are shareable.
- **Item detail:** quick optimistic status changes, full edit form, comments (post/delete), reporter/assignee permission checks, delete confirmation dialog.
- **Settings:** profile name update, workspace projects/labels, session info, sign out.
- **Command palette (`Ctrl/⌘ K`):** jump to pages, start a new issue/bug/feature/task, open shortcuts, or sign out.
- **Keyboard shortcuts:** `N` new item, `/` open palette, `?` shortcuts help, `Ctrl/⌘ 1/2/3` dashboard scopes, `Esc` close dialogs.
- **Polish:** skeleton loaders, empty states, error boundaries (`error.tsx`, `global-error.tsx`, `not-found.tsx`), responsive layout down to mobile.

## Routes

### Pages

| Path | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Server redirect to `/dashboard` (signed in) or `/login`. |
| `/login` | Public | Sign in (demo autofill). Signed-in users are sent to `/dashboard`. |
| `/register` | Public | Create an account (auto signs in). |
| `/dashboard` | Protected | Overview + filterable item grid. |
| `/dashboard/items/new` | Protected | Create item. |
| `/dashboard/items/[id]` | Protected | Item detail, editing, comments. |
| `/dashboard/settings` | Protected | Profile, workspace, session. |

### API

| Method & path | Description |
| --- | --- |
| `POST /api/auth/register` | Create account (Zod validated) and start a session. |
| `POST /api/auth/login` | Sign in; rate limited per email/IP. |
| `POST /api/auth/logout` | Destroy session. |
| `GET /api/auth/me` | Current user (`401` when signed out). |
| `PATCH /api/auth/me` | Update display name. |
| `GET /api/items` | List items. Query: `search`, `status`, `priority`, `type`, `assigneeId`, `projectId`, `filter` (`all`/`mine`/`team`/`reported`), `page`, `limit`. |
| `POST /api/items` | Create item. |
| `GET /api/items/[id]` | Item with relations. |
| `PATCH /api/items/[id]` | Update item (reporter or assignee). `null` clears nullable fields; `labelIds: []` clears labels. |
| `DELETE /api/items/[id]` | Delete item (reporter only). |
| `GET /api/items/stats` | Workspace counts: total, mine, reported, by status/priority/type. |
| `GET /api/items/[id]/comments` | List comments. |
| `POST /api/items/[id]/comments` | Add comment. |
| `DELETE /api/comments/[id]` | Delete comment (author or item reporter). |
| `GET /api/projects` | Projects with item counts. |
| `GET /api/labels` | Labels with item counts. |
| `GET /api/users` | Public user directory for assignee pickers. |

All API errors are JSON: `{ "error": "..." }` (with `details` for validation issues). Status codes: `400` validation/malformed JSON, `401` unauthenticated, `403` forbidden, `404` missing, `409` duplicate email, `429` rate limited, `500` unexpected.

## Auth & permissions

- Every signed-in user shares one workspace and can view every item.
- Only the reporter or assignee can edit an item; only the reporter can delete it.
- Any signed-in user can comment; a comment can be deleted by its author or the item's reporter.
- `src/proxy.ts` protects all pages and `/api/*` routes except `/`, `/login`, `/register`, and `/api/auth/login|register|me`. Unauthenticated pages redirect to `/login?redirect=...`; unauthenticated API calls get `401`.
- Signing out clears the React Query cache so cached data never leaks between accounts.

## Project structure

```
prisma/
  schema.prisma            SQLite models: User, Session, Item, Project, Comment, Label
  migrations/              init + index migrations
  seed.js                  idempotent demo seed
src/
  app/
    (auth)/                login, register, auth error boundary
    (dashboard)/dashboard/ layout, overview, items/new, items/[id], settings, loading/error
    api/                   auth, items, comments, projects, labels, users
    error.tsx, global-error.tsx, not-found.tsx, page.tsx (root redirect)
  components/
    bento/                 StatCard, ItemCard, BentoGrid, StatusOverview, PriorityOverview
    command-palette/       cmdk palette + shortcuts dialog + global key handler
    items/                 badges + label picker
    providers/             TanStack Query + AuthProvider (session + signOut)
    ui/                    buttons, cards, inputs, select, dropdown, skeleton, etc.
  hooks/                   useItems, useComments, useMetadata, useCommandPalette
  lib/                     api helpers, auth, session, validations, constants, utils, rate-limit
  proxy.ts                 Next 16 auth gateway
```

## Notes

- Dates: the UI converts `datetime-local` values to ISO strings before sending; `dueDate` accepts ISO strings or `YYYY-MM-DD`.
- The dashboard uses URL search params as the single source of truth, so filters/search/pagination survive reloads and can be shared.
- The seed script is safe to re-run (`npm run seed`).

Test review
