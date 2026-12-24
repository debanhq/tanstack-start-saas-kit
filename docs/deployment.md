# Deployment

The app builds with [Nitro](https://nitro.build) (`nitro/vite`), the adapter the
[TanStack Start hosting guide](https://tanstack.com/start/latest/docs/framework/react/guide/hosting)
recommends for Node-style hosts. `npm run build` writes a self-contained server to `.output/`.
Nitro detects Vercel and Netlify automatically; everywhere else it builds a Node server you start
with `npm start`.

Every deployment needs:

| Variable                | Notes                                                                                                             |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`    | Required in production, 32+ chars. `openssl rand -base64 32`                                                      |
| `BETTER_AUTH_URL`       | Required in production. Public URL, e.g. `https://app.example.com`                                                |
| `DATABASE_URL`          | Required in production. `file:/data/app.db` (persistent disk) or `libsql://…` (Turso)                             |
| `DATABASE_AUTH_TOKEN`   | Turso only. Keep the token here, not in the URL                                                                   |
| `GITHUB_*` / `GOOGLE_*` | Optional. Add the production callback URL to each OAuth app: `https://<your-domain>/api/auth/callback/<provider>` |

Run migrations before each release with `npm run db:migrate`. It is a plain Node script that only
needs production dependencies.

`NODE_ENV=production npm run db:migrate` exits instead of creating a throwaway `local.db` when
`DATABASE_URL` is missing (without `NODE_ENV=production` it creates one and reports success). Run
it where the database is reachable: with a `file:` URL on a volume, that means in the running
service (Railway does this at start, see below), not in a separate build or pre-deploy container.

## Development values are refused

> **Never take your development `.env` to a server.** Its secret is on your machine, maybe in
> backups, chats or a repository. Anyone who has it can sign cookies and tokens your app trusts.

A built server is treated as production even if `NODE_ENV` is not set. It refuses to start, and
says why in the log, when:

- `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` or `DATABASE_URL` is missing, or the secret is shorter
  than 32 characters;
- the secret is a development one (`dev-only-…` from `npm run setup`, the values used by the
  tests and CI, Better Auth's default, or an obvious placeholder);
- `BETTER_AUTH_URL` points at localhost;
- `DATABASE_URL` is `file:local.db`.

On serverless hosts (Vercel, Netlify) there is no long-running server to stop: every request
fails, with the same message in the function log.

To run a production build on your own machine, set `ALLOW_LOCALHOST_PRODUCTION=true` with a
localhost `BETTER_AUTH_URL`. The flag does nothing for any other URL.

### Already deployed? Check and rotate

A secret created by `npm run setup` in an earlier version has no `dev-only-` prefix, so the server
cannot recognize it. Compare the two yourself, without printing either:

```bash
# On your development machine
grep '^BETTER_AUTH_SECRET=' .env | cut -d= -f2- | tr -d '"\n' | shasum -a 256
# In the production environment (e.g. `railway ssh`, or your server's shell)
printf %s "$BETTER_AUTH_SECRET" | shasum -a 256
```

If the two lines match, or you are not sure where the production secret has been, replace it:

```bash
openssl rand -base64 32   # set the output as BETTER_AUTH_SECRET on the host, then redeploy
```

Everyone is signed out and has to sign in again. Accounts and passwords are not affected.

If your database URL carried its token (`libsql://…?authToken=…`), earlier versions could write it
to the deploy logs. Create a new Turso token and keep it in `DATABASE_AUTH_TOKEN`:

```bash
turso db tokens invalidate <database>   # revokes every token of the database's group
turso db tokens create <database>       # set as DATABASE_AUTH_TOKEN, then redeploy
```

## Which database?

SQLite needs a disk that survives restarts.

- **Railway, Fly.io, a VPS:** mount a volume and use `DATABASE_URL=file:/data/app.db`.
  No extra service needed.
- **Vercel, Netlify (serverless):** the filesystem is ephemeral, so use
  [Turso](https://turso.tech) (hosted libSQL, free tier):

  ```bash
  turso db create my-app
  turso db show my-app --url        # -> DATABASE_URL
  turso db tokens create my-app     # -> DATABASE_AUTH_TOKEN
  ```

The code is the same either way: the libSQL client handles `file:` and `libsql://` URLs.

## Railway (recommended, official TanStack hosting partner)

`railway.json` is already configured: Railpack builds the app, the start command runs
`npm run db:migrate && npm start`, and `/api/health` is the health check.

Migrations run at start, not as a Railway
[pre-deploy command](https://docs.railway.com/guides/pre-deploy-command), because pre-deploy
commands run without the service's volumes. With `DATABASE_URL=file:/data/app.db` a pre-deploy
migration would fail, or write to a throwaway file while the real database stays empty.
`/api/health` returns 503 with `"reason": "not_migrated"` until the database has every
migration bundled with the build, so a deploy that skipped migrations never goes live.
Already-applied migrations are skipped, so running them on every start is safe. If a migration
fails, the server does not start, the deployment fails its health check and the error is in the
deploy logs.

1. Push the repo to GitHub, then create a new Railway project → **Deploy from GitHub repo**.
2. Right-click the service → **Attach volume**, mount path `/data`.
3. Set the variables: `DATABASE_URL=file:/data/app.db`, `BETTER_AUTH_SECRET`, and
   `BETTER_AUTH_URL` (your Railway domain, see **Settings → Networking → Generate domain**).
4. Deploy.

## Vercel

1. Create a Turso database (see above).
2. Import the repo on Vercel and keep the detected build settings. Nitro detects the Vercel
   build environment and outputs Vercel's Build Output API format.
3. Set the variables (`DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `BETTER_AUTH_SECRET`,
   `BETTER_AUTH_URL`).
4. Set the build command to `npm run db:migrate && npm run build`.

## Netlify

1. Create a Turso database (see above).
2. Import the repo on Netlify. Nitro detects Netlify and emits functions plus static assets.
3. Set the same variables as for Vercel, and the build command to
   `npm run db:migrate && npm run build`.

## Any Node host / VPS

Needs Node.js 22.22+.

```bash
npm ci
cp .env.example .env   # then set BETTER_AUTH_SECRET, BETTER_AUTH_URL and DATABASE_URL
npm run build
NODE_ENV=production npm run db:migrate
NODE_ENV=production PORT=3000 npm start
```

Both `db:migrate` and `start` read `.env` if present; variables already set in the environment win.
On the server, `BETTER_AUTH_URL` is your public URL, and `DATABASE_URL` should point outside the
directory you redeploy, e.g. `file:/var/lib/my-app/app.db` (the directory must exist).

Check it: `curl http://localhost:3000/api/health` returns `{"status":"ok"}`, or a 503 with
`"reason":"not_migrated"` if the migrations have not run.

Put it behind a reverse proxy (Caddy, nginx) that terminates TLS.

## Production checklist

- [ ] `BETTER_AUTH_SECRET` is unique per environment, not committed, and not the one from your
      development machine.
- [ ] `BETTER_AUTH_URL` matches the public URL exactly (scheme + host).
- [ ] OAuth apps have the production callback URLs.
- [ ] Database is persistent (volume or Turso) and backed up.
- [ ] Rate limiting is on (default in production). It is in-memory, so with several instances
      each instance limits separately. For a shared limit, switch Better Auth's
      [`rateLimit.storage`](https://www.better-auth.com/docs/concepts/rate-limit) to `database`.
