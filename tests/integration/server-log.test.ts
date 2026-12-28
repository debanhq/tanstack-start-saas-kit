import { sql } from 'drizzle-orm'
import { afterEach, expect, it, vi } from 'vitest'
import { redactConsole } from '@/lib/server-log'
import { cookieFrom, createTestAuth } from './test-auth'

const original = { ...console }
afterEach(() => {
  Object.assign(console, original)
})

it('logs a failed session lookup without the session token', async () => {
  const lines: unknown[] = []
  for (const method of ['debug', 'info', 'log', 'warn', 'error'] as const) {
    console[method] = vi.fn((...args: unknown[]) => lines.push(...args))
  }
  redactConsole(console)

  const { db, request } = await createTestAuth()
  const signUp = await request('/sign-up/email', {
    body: { name: 'Ada', email: 'ada@example.com', password: 'correct-horse-battery' },
  })
  const { token } = (await signUp.json()) as { token: string }
  await db.run(sql`alter table session rename to session_gone`)

  const response = await request('/get-session', { cookie: cookieFrom(signUp) })

  expect(response.status).toBe(500)
  const log = lines.map(String).join('\n')
  expect(log).toContain('Failed query')
  expect(log).not.toContain(token)
})
