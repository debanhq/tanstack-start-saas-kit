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
| `TRUSTED_IP_HEADER`     | Only behind your own reverse proxy: see [Behind a proxy](#behind-a-proxy)                                         |
| `TRUSTED_PROXIES`       | Only when that header is a list: your proxies' IPs or CIDR ranges                                                 |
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

## Server logs

A failed database query raises an error that quotes the values it ran with, and a driver error can
quote the database URL. The server removes both from what it writes with `console`, including what
libraries write: query values show as `params: [redacted]`, and an error prints as its name,
message, code and stack. Other properties of an error are dropped. Logging that bypasses `console`
(a logger writing to `process.stdout`, an error-tracking SDK) is not covered: pass its errors
through `redact()` from `src/lib/server-log.ts`, or configure its own scrubbing.

Versions up to 0.3.2 did not do this. Limit who can read the logs they wrote, or delete them. If
people who should not have account access could read them, rotate any database credential that was
part of `DATABASE_URL`, and sign everyone out by deleting the rows of the `session` table.

## Behind a proxy

The sign-in rate limit counts attempts per client address. A request header is only as
trustworthy as whatever set it, so by default the app reads none and uses the address of the
connection. Behind a reverse proxy that address is the proxy's, so **all visitors share one
limit** (3 sign-in attempts every 10 seconds) until you name the header your proxy sets:

| Where the app runs                            | What to set                                                       |
| --------------------------------------------- | ----------------------------------------------------------------- |
| Vercel, Netlify, with no other proxy in front | Nothing: the platform reports the client address                  |
| Another proxy in front of Vercel or Netlify   | See [below](#a-proxy-in-front-of-vercel-or-netlify)               |
| Node, reachable directly                      | Nothing                                                           |
| Railway                                       | `TRUSTED_IP_HEADER=x-real-ip`                                     |
| nginx or Caddy                                | `TRUSTED_IP_HEADER=x-real-ip`, and make the proxy set it          |
| Cloudflare in front of your server            | `TRUSTED_IP_HEADER=cf-connecting-ip`                              |
| Proxies that append to `x-forwarded-for`      | `TRUSTED_IP_HEADER=x-forwarded-for` and `TRUSTED_PROXIES=<CIDRs>` |

```nginx
proxy_set_header X-Real-IP $remote_addr;
```

```
# Caddyfile
reverse_proxy localhost:3000 {
  header_up X-Real-IP {remote_host}
}
```

Set this only if every request reaches the app through that proxy, and the proxy overwrites the
header. Anyone who can reach the app's port directly can send the header themselves, so close the
port to the public.

**The app does not choose the header for you**, not even on a platform it could recognize, such as
Railway. Neither a request nor a platform's environment variables prove that all traffic came
through the proxy, and where some can get around it, a header trusted on a guess would let a
visitor choose the address the limit counts. The price of leaving it unset behind a proxy is that
everyone shares the limit: one person's wrong attempts make sign-in answer "Too many requests" for
the others, and someone who keeps trying can keep them out. Set the variable before you open the
app to users.

In production, a Node server without `TRUSTED_IP_HEADER` logs a warning at start-up (ignore it if
visitors connect to the server directly), and warns once more if requests seem to arrive through a
proxy. The address stored with each session is the one the rate limit uses.

**Not tested on a live deployment:** what this page says about Railway, Vercel and Netlify follows
Nitro's deployment presets and each provider's documentation. We have not deployed the kit to
them and measured it, so run the check below after you deploy.

### A proxy in front of Vercel or Netlify

"Nothing to set" holds only when visitors connect to the platform directly. With Cloudflare or
another proxy in front, the address the platform reports can be the proxy's, so visitors share
limits. On Vercel this is because it overwrites `x-forwarded-for` with the address that connected
to it: see Vercel's guide to
[reverse proxies and verified proxies](https://vercel.com/kb/guide/how-to-setup-verified-proxy)
for the setting that fits your plan and proxy. Naming your proxy's header in `TRUSTED_IP_HEADER`
is safe only if nobody can reach the deployment around the proxy, including at its
`*.vercel.app` or `*.netlify.app` address.

### Check it after you deploy

Use two different networks, for example your computer on Wi-Fi and a phone on mobile data.

1. On the first, keep one visitor limited. It prints `401` three times, then mostly `429`:

   ```bash
   URL=https://app.example.com   # your BETTER_AUTH_URL
   while true; do
     curl -s -o /dev/null -w '%{http_code}\n' "$URL/api/auth/sign-in/email" -H "origin: $URL" \
       -H 'content-type: application/json' -d '{"email":"nobody@example.com","password":"wrong-password"}'
     sleep 1
   done
   ```

2. While it runs, open `/login` on the second network and sign in with a wrong password, twice.
   "Invalid email or password" means each visitor has their own limit. "Too many requests" means
   they share one: check `TRUSTED_IP_HEADER`.

On Vercel and Netlify the counters live in the memory of each function instance. If the first
network never gets a `429`, its attempts were spread over several instances, and the check tells
you nothing either way.

## Framing

Every response carries `X-Frame-Options: DENY` and
`Content-Security-Policy: frame-ancestors 'none'`, so no site, your own included, can show the app
in a frame and trick a visitor into clicking through it. The headers are set in `vite.config.ts`
(`routeRules`):

- **Frame it from your own origin:** use `SAMEORIGIN` and `frame-ancestors 'self'`.
- **Frame it from another site:** delete `X-Frame-Options` and list the origins, e.g.
  `frame-ancestors 'self' https://portal.example.com`.

If you add a fuller Content Security Policy, keep `frame-ancestors` in it.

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
3. Set the variables: `TRUSTED_IP_HEADER=x-real-ip` (see [Behind a proxy](#behind-a-proxy)),
   `DATABASE_URL=file:/data/app.db`, `BETTER_AUTH_SECRET`, and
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

Put it behind a reverse proxy (Caddy, nginx) that terminates TLS, and set `TRUSTED_IP_HEADER`
([Behind a proxy](#behind-a-proxy)).

## Production checklist

- [ ] `BETTER_AUTH_SECRET` is unique per environment, not committed, and not the one from your
      development machine.
- [ ] `BETTER_AUTH_URL` matches the public URL exactly (scheme + host).
- [ ] OAuth apps have the production callback URLs.
- [ ] Database is persistent (volume or Turso) and backed up.
- [ ] Behind a proxy, `TRUSTED_IP_HEADER` names the header it sets, and the app is not reachable
      around it.
- [ ] Rate limiting is on (default in production). It is in-memory, so with several instances
      each instance limits separately. For a shared limit, switch Better Auth's
      [`rateLimit.storage`](https://www.better-auth.com/docs/concepts/rate-limit) to `database`.
