# TanStack Start SaaS Kit

```bash
git clone https://github.com/debanhq/tanstack-start-saas-kit.git my-app && cd my-app && npm install && npm run setup && npm run dev
```

- **For:** developers starting a single-tenant SaaS or side project on TanStack Start, Better Auth, Drizzle and shadcn/ui. Needs Node.js 22.22+, npm, git.
- **Not for:** apps that need organizations, roles or billing out of the box, or Postgres.
- **Already built, compared with starting from scratch:** email/password + GitHub/Google sign-in, protected dashboard, account settings, database migrations, env validation, landing page, English/Chinese, tests, CI.
- **Known limits:** sends no email (so no password reset or email verification); SQLite/libSQL only; rate limits are per server instance; behind your own reverse proxy, including Railway's, all visitors share one sign-in limit until you [set `TRUSTED_IP_HEADER`](docs/deployment.md#behind-a-proxy); not tested on Windows.

A free, open-source (MIT) starter. Each integration follows the official guide linked in
[docs/stack.md](docs/stack.md), and lint, typecheck, unit, integration and E2E tests all run in CI.

![Landing page](docs/screenshots/landing.png)

## Features

- **TanStack Start 1.170** (stable) on React 19, Vite 8 and Nitro
- **Better Auth**: email and password sign-in, plus GitHub and Google OAuth. A provider's
  button only appears once its credentials are configured.
- **Drizzle ORM on libSQL**: a local SQLite file needs no setup, and production runs on Turso
  or a persistent volume with the same code
- **Protected app shell** with a session guard and `authMiddleware` on server functions
- **Dashboard** with account overview and a getting-started checklist
- **Settings**: profile, password change, connected accounts, sign out other sessions,
  delete account
- **Landing page** with features and FAQ
- **shadcn/ui + Tailwind CSS v4**, light/dark/system theme with no flash on load
- **i18n**: English and Simplified Chinese across the landing page, sign-in/sign-up, dashboard
  and settings, with [use-intl](https://next-intl.dev/docs/environments/core-library), typed
  message keys, a language switcher, and the language picked from a cookie or `Accept-Language`
- **Type-safe env** validated with zod. A production server refuses to start with a missing, weak or development secret, a localhost `BETTER_AUTH_URL` or the development database `file:local.db`, and says why in the log
- **Hardened defaults**: no site can frame the pages, and the sign-in rate limit counts by the
  connection address, not by headers a visitor can forge
- **Quality gates**: TypeScript strict, Biome, Vitest (unit tests, plus integration tests
  against a real in-memory DB) and Playwright E2E, all run by GitHub Actions
- **Deploy** to any Node host (the E2E suite runs the production Node build); the Railway, Vercel
  and Netlify guides follow their docs but are not yet tested on a live deployment. Includes a
  `/api/health` endpoint
- **AI-ready**: `AGENTS.md` and `CLAUDE.md` describe the conventions for coding agents

## Quick start

Requirements: Node.js 22.22+, npm and git. No Docker and no database server.

```bash
git clone https://github.com/debanhq/tanstack-start-saas-kit.git my-app
cd my-app
npm install
npm run setup   # creates .env with a generated secret and migrates local.db
npm run dev     # http://localhost:3000
```

Sign up at `/signup` to reach the dashboard.

The dev server needs port 3000 and stops if it is taken, because sign-in only works on the URL in
`BETTER_AUTH_URL`. To use another port, set `BETTER_AUTH_URL=http://localhost:3001` in `.env` and run
`npm run dev -- --port 3001`.

### Run the tests

```bash
npm run lint && npm run typecheck && npm test
npx playwright install chromium   # once; on Linux add --with-deps
npm run test:e2e                  # builds the app and serves it on port 3100
```

### Don't need the landing page or Chinese?

[docs/trimming.md](docs/trimming.md) lists what to delete and edit for each.

### Enable GitHub / Google sign-in (optional)

1. Create an OAuth app:
   - GitHub: <https://github.com/settings/developers>, callback
     `http://localhost:3000/api/auth/callback/github`
   - Google: <https://console.cloud.google.com/apis/credentials>, redirect URI
     `http://localhost:3000/api/auth/callback/google`
2. Put the client ID and secret in `.env` (`GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`,
   `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) and restart `npm run dev`.

`.env.example` documents every variable.

## Screenshots

| Sign in                                    | Dashboard                                                      |
| ------------------------------------------ | -------------------------------------------------------------- |
| ![Sign in](docs/screenshots/login.png)     | ![Dashboard](docs/screenshots/dashboard.png)                   |
| **Settings**                               | **Dark mode**                                                  |
| ![Settings](docs/screenshots/settings.png) | ![Dashboard in dark mode](docs/screenshots/dashboard-dark.png) |

To regenerate them, run `npm run screenshots`.

## Scripts

| Command                             | What it does                                                 |
| ----------------------------------- | ------------------------------------------------------------ |
| `npm run dev`                       | Start the dev server on port 3000                            |
| `npm run build` / `npm start`       | Production build in `.output/` and start it                  |
| `npm run lint` / `npm run lint:fix` | Biome lint + format check / auto-fix                         |
| `npm run typecheck`                 | `tsc --noEmit` (strict)                                      |
| `npm test`                          | Vitest unit + integration tests                              |
| `npm run test:e2e`                  | Playwright E2E against the production build                  |
| `npm run db:generate`               | Generate a SQL migration after a schema change               |
| `npm run db:migrate`                | Apply migrations                                             |
| `npm run db:studio`                 | Browse the database with Drizzle Studio                      |
| `npm run auth:generate`             | Regenerate the Better Auth schema after changing auth config |

To run the production build with your development `.env`:
`ALLOW_LOCALHOST_PRODUCTION=true npm start`.

## Project structure

```
src/
  routes/            file-based routes: landing, /login, /signup, /dashboard, /settings, /api/*
  server/            server functions + authMiddleware
  lib/auth/          Better Auth factory, server instance, browser client, OAuth detection
  lib/               env validation, form schemas, site config, theme
  db/                Drizzle client and schema
  components/        app, marketing, settings and shadcn/ui components
tests/               unit, integration (in-memory DB), e2e (Playwright)
drizzle/             SQL migrations
docs/                deployment and trimming guides, stack & sources, screenshots
```

Product name, copy and links live in `src/lib/site.ts`.

## Adding your own data

```ts
// src/db/projects.ts
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { user } from './auth-schema'

export const project = sqliteTable('project', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
})
```

Re-export the new table from `src/db/schema.ts` and run `npm run db:generate && npm run db:migrate`.
Then read it from a server function guarded by `authMiddleware`. `src/server/account.functions.ts`
is a working example.

## Deployment

TanStack Start's official hosting partners include Railway and Netlify, and Nitro also targets
Vercel and any Node host. [docs/deployment.md](docs/deployment.md) has step-by-step guides.
(The Railway, Vercel and Netlify steps are untested on live deployments.)

- **Railway** (recommended): `railway.json` is included. Attach a volume at `/data`, set four
  variables (`DATABASE_URL=file:/data/app.db`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`,
  `TRUSTED_IP_HEADER=x-real-ip`), and deploy. Without `TRUSTED_IP_HEADER` the app still starts, but
  all visitors share one sign-in limit (3 attempts every 10 seconds), so they can lock each other
  out. Not yet tested on a live Railway deployment: run the
  [check](docs/deployment.md#check-it-after-you-deploy) afterwards.
- **Vercel / Netlify**: use [Turso](https://turso.tech) for the database. No code changes are
  needed.
- **Any Node host**: run `npm run build && npm run db:migrate && npm start`. Production needs real values: a server with a development secret or a localhost URL [refuses to start](docs/deployment.md#development-values-are-refused).

### What to configure for production

- **Behind a reverse proxy** (Railway, nginx, Caddy, Cloudflare in front of your server): set
  `TRUSTED_IP_HEADER` to the header your proxy puts the client IP in (`x-real-ip` on Railway, per
  Railway's docs; not verified on a live deployment).
  By default the sign-in rate limit counts by the connection address and reads no header, so
  without this all visitors behind the proxy share one limit, and a production Node server logs a
  warning at start-up. Vercel and Netlify need nothing when no other proxy is in front of them.
  Details: [Behind a proxy](docs/deployment.md#behind-a-proxy).
- **Framing**: every response says `X-Frame-Options: DENY` and `frame-ancestors 'none'`. If you
  embed the app somewhere on purpose, [change the headers](docs/deployment.md#framing).

## Pro edition

The Pro edition is no longer on sale. The free, MIT-licensed edition is maintained.

## Translations

UI text lives in `src/lib/i18n/messages/en.ts` (the source of truth for keys) and `zh.ts`, which
is typed against it, so a missing key fails `npm run typecheck`. Components call
`useTranslations('<namespace>')` from `use-intl`. To add a language, add its code to
`src/lib/i18n/config.ts` and a `messages/<code>.ts` file. The chosen language is stored in the
`locale` cookie; on a first visit it comes from the browser's `Accept-Language`.

## Tutorials

Step-by-step guides built on this kit:

- [TanStack Start + Better Auth Protected Routes with a Pathless Layout Route](https://deban.app/tutorials/tanstack-start-better-auth-protected-routes/)
- [TanStack Start + Better Auth Middleware: Securing Server Functions](https://deban.app/tutorials/tanstack-start-better-auth-middleware/)
- [Better Auth in TanStack Start: Cookies, SSR Sessions and the tanstackStartCookies Plugin](https://deban.app/tutorials/better-auth-tanstack-start-cookies/)
- [Better Auth Account Settings in TanStack Start: Sessions, Account Linking and Delete Account](https://deban.app/tutorials/better-auth-account-settings-tanstack-start/)
- [TanStack Start + Better Auth + Drizzle: From Clone to Production on Railway](https://deban.app/tutorials/tanstack-start-better-auth-drizzle-railway/)

## Tech stack & versions

See [docs/stack.md](docs/stack.md) for exact versions, links to the official integration
guides each piece follows, and the reasons behind the database choice.

## Contributing

Issues and PRs are welcome. Before you open a PR, please run (the E2E step needs the browser from
[Run the tests](#run-the-tests)):

```bash
npm run lint && npm run typecheck && npm test && npm run test:e2e
```

## Security

See [SECURITY.md](SECURITY.md) for how to report a vulnerability.

## License

[MIT](LICENSE) © Deban
