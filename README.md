# TanStack Start SaaS Kit

```bash
git clone https://github.com/debanhq/tanstack-start-saas-kit.git my-app && cd my-app && npm install && npm run setup && npm run dev
```

- **For:** developers starting a single-tenant SaaS or side project on TanStack Start, Better Auth, Drizzle and shadcn/ui. Needs Node.js 22.22+, npm, git.
- **Not for:** apps that need organizations, roles or billing out of the box (see [Pro](#free-vs-pro)), or Postgres in the free kit.
- **Already built, compared with starting from scratch:** email/password + GitHub/Google sign-in, protected dashboard, account settings, database migrations, env validation, landing page, English/Chinese, tests, CI.
- **Known limits:** sends no email (so no password reset or email verification); SQLite/libSQL only; rate limits are per server instance; not tested on Windows.

A free, open-source (MIT) starter. Each integration follows the official documentation, and lint,
typecheck, unit, integration and E2E tests all run in CI.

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
- **Landing page** with features, editions and FAQ
- **shadcn/ui + Tailwind CSS v4**, light/dark/system theme with no flash on load
- **i18n**: English and Simplified Chinese across the landing page, sign-in/sign-up, dashboard
  and settings, with [use-intl](https://next-intl.dev/docs/environments/core-library), typed
  message keys, a language switcher, and the language picked from a cookie or `Accept-Language`
- **Type-safe env** validated with zod. A production server refuses to start with a missing, weak or development secret, a localhost `BETTER_AUTH_URL` or a throwaway database, and says why in the log
- **Quality gates**: TypeScript strict, Biome, Vitest (unit tests, plus integration tests
  against a real in-memory DB) and Playwright E2E, all run by GitHub Actions
- **Deploy** to Railway, Vercel, Netlify or any Node host; includes a `/api/health` endpoint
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

![Editions section](docs/screenshots/editions.png)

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
  lib/               env validation, form schemas, site/pricing config, theme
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

- **Railway** (recommended): `railway.json` is included. Attach a volume, set three
  variables, and deploy.
- **Vercel / Netlify**: use [Turso](https://turso.tech) for the database. No code changes are
  needed.
- **Any Node host**: run `npm run build && npm run db:migrate && npm start`. Production needs real values: a server with a development secret or a localhost URL [refuses to start](docs/deployment.md#development-values-are-refused).

## Free vs Pro

The free kit is a complete single-tenant app. **Pro** is the commercial edition, built on this
exact codebase, and adds the multi-tenant features B2B customers expect. It is available now.

### What Pro adds

- **Organizations / workspaces** (multi-tenant) with an organization switcher and onboarding
- **RBAC** with owner, admin and member roles, checked on the server
- **Member invitations by email**: accept, decline, expiry, resend and cancel
- **Stripe Billing**: per-seat and usage-based plans, signature-verified idempotent webhooks
  and the Stripe customer portal
- **Polar** as an optional billing backend behind the same billing interface
- **Audit log** of organization, member, invitation and admin events
- **Super-admin console**
- **Email templates** built with React Email (invitation, email verification, welcome)
- **English and Simplified Chinese** for every Pro screen, on the free kit's i18n setup
- **SQLite / libSQL and Postgres (Neon)**
- **Docker** images for SQLite and Postgres, plus a **Cloudflare Workers** build and deploy
  configuration
- **Full Playwright E2E suite** (sign-up, organizations, invitations, roles, billing against a
  mocked Stripe API), run against SQLite and Postgres in CI

|                                                     |       Free (this repo)        |               Pro                |
| --------------------------------------------------- | :---------------------------: | :------------------------------: |
| TanStack Start + Better Auth + Drizzle + shadcn/ui  |              ✅               |                ✅                |
| Email/password + GitHub/Google OAuth                |              ✅               |                ✅                |
| Dashboard, profile & account settings               |              ✅               |                ✅                |
| Landing page with features, editions and FAQ        |              ✅               |                ✅                |
| TypeScript strict, Biome, Vitest, GitHub Actions CI |              ✅               |                ✅                |
| E2E tests (Playwright)                              | Basic: sign-up / sign-in flow |          Full E2E suite          |
| Deploy to Railway / Vercel / Netlify / Node         |              ✅               |                ✅                |
| Organizations / workspaces (multi-tenant)           |               —               |                ✅                |
| RBAC: owner / admin / member                        |               —               |                ✅                |
| Member invitations by email                         |               —               |                ✅                |
| Stripe Billing: per-seat and usage-based            |               —               |                ✅                |
| Idempotent Stripe webhooks + customer portal        |               —               |                ✅                |
| Polar as an optional billing backend                |               —               |                ✅                |
| Audit log                                           |               —               |                ✅                |
| Super-admin console                                 |               —               |                ✅                |
| Email templates (React Email)                       |               —               |                ✅                |
| i18n: English + Simplified Chinese                  |              ✅               |                ✅                |
| Databases                                           |        SQLite / libSQL        | SQLite / libSQL, Postgres (Neon) |
| Docker deployment                                   |               —               |                ✅                |
| Cloudflare Workers                                  |               —               |      Build + deploy config       |

### Pricing

|            | Pro Solo                                                                                         | Pro Team                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Price      | $19                                                                                              | $39                                                                                              |
| Developers | 1                                                                                                | Up to 10                                                                                         |
| Buy        | 👉 **[Buy Pro Solo](https://buy.polar.sh/polar_cl_2myVK5VqXlcU0dOKqLR29kfyag0bSgOQj7yaC1b3ElD)** | 👉 **[Buy Pro Team](https://buy.polar.sh/polar_cl_WA85qEruO4VQeyunRpxd8saGfWPS2k6pk89lo3U1469)** |

- One-time payment and a perpetual license. You get updates for as long as the kit is
  maintained.
- Right after purchase, your GitHub account automatically gets read access to the private Pro
  repository.
- Checkout runs on Polar. The seller name shown on the checkout page is **"Deban"**: that is
  the Polar account of Mvoties.

## Translations

UI text lives in `src/lib/i18n/messages/en.ts` (the source of truth for keys) and `zh.ts`, which
is typed against it, so a missing key fails `npm run typecheck`. Components call
`useTranslations('<namespace>')` from `use-intl`. To add a language, add its code to
`src/lib/i18n/config.ts` and a `messages/<code>.ts` file. The chosen language is stored in the
`locale` cookie; on a first visit it comes from the browser's `Accept-Language`.

## Tutorials

Step-by-step guides built on this kit:

- [TanStack Start + Better Auth Protected Routes with a Pathless Layout Route](https://debanian.github.io/tutorials/tanstack-start-better-auth-protected-routes/)
- [TanStack Start + Better Auth Middleware: Securing Server Functions](https://debanian.github.io/tutorials/tanstack-start-better-auth-middleware/)
- [Better Auth in TanStack Start: Cookies, SSR Sessions and the tanstackStartCookies Plugin](https://debanian.github.io/tutorials/better-auth-tanstack-start-cookies/)
- [Better Auth Account Settings in TanStack Start: Sessions, Account Linking and Delete Account](https://debanian.github.io/tutorials/better-auth-account-settings-tanstack-start/)
- [TanStack Start + Better Auth + Drizzle: From Clone to Production on Railway](https://debanian.github.io/tutorials/tanstack-start-better-auth-drizzle-railway/)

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

[MIT](LICENSE) © Mvoties
