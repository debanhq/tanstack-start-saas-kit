import { type ChildProcess, execFileSync, spawn } from 'node:child_process'
import { rmSync } from 'node:fs'
import { expect, test } from './fixtures'

test('no response may be shown in a frame', async ({ request }) => {
  for (const path of [
    '/',
    '/login',
    '/api/health',
    '/api/auth/get-session',
    '/nope',
    '/favicon.ico',
  ]) {
    const headers = (await request.get(path)).headers()
    expect(headers['content-security-policy'], path).toBe("frame-ancestors 'none'")
    expect(headers['x-frame-options'], path).toBe('DENY')
  }
})

// A second server with the rate limiter on: the shared one has it off for the other tests.
test.describe('sign-in rate limit on the built server', () => {
  const PORT = 3101
  const DATABASE_URL = 'file:e2e-rate-limit.db'
  let server: ChildProcess

  test.beforeAll(async () => {
    const env = {
      PATH: process.env.PATH,
      PORT: String(PORT),
      DATABASE_URL,
      BETTER_AUTH_URL: `http://localhost:${PORT}`,
      BETTER_AUTH_SECRET: 'e2e-only-secret-e2e-only-secret-e2e-only',
      ALLOW_LOCALHOST_PRODUCTION: 'true',
    }
    execFileSync(process.execPath, ['scripts/migrate.mjs'], { env })
    server = spawn(process.execPath, ['.output/server/index.mjs'], { env })
    await expect
      .poll(() =>
        fetch(`http://127.0.0.1:${PORT}/api/health`).then(
          (r) => r.status,
          () => 0,
        ),
      )
      .toBe(200)
  })

  test.afterAll(() => {
    server.kill()
    rmSync('e2e-rate-limit.db', { force: true })
  })

  async function signIn(host: string, forwardedFor: string) {
    const response = await fetch(`http://${host}:${PORT}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: `http://localhost:${PORT}`,
        'x-forwarded-for': forwardedFor,
      },
      body: JSON.stringify({ email: 'victim@example.com', password: 'wrong-password' }),
    })
    return response.status
  }

  test('counts by the connection address, not by x-forwarded-for', async () => {
    const statuses: number[] = []
    for (let i = 0; i < 5; i++) statuses.push(await signIn('127.0.0.1', `198.51.100.${i}`))
    expect(statuses).toEqual([401, 401, 401, 429, 429])

    // Another client address (IPv6 loopback) has its own limit.
    expect(await signIn('[::1]', '198.51.100.0')).toBe(401)
  })
})
