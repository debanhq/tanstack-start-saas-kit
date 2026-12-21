import { migrate } from 'drizzle-orm/libsql/migrator'
import { createDb } from '@/db/client'
import { createAuth } from '@/lib/auth/create-auth'
import { parseServerEnv } from '@/lib/env'

export const BASE_URL = 'http://localhost:3000'

/** A fresh Better Auth instance backed by its own in-memory SQLite database. */
export async function createTestAuth(extraEnv: Record<string, string> = {}) {
  const db = createDb({ url: ':memory:' })
  await migrate(db, { migrationsFolder: 'drizzle' })
  const env = parseServerEnv({
    NODE_ENV: 'test',
    BETTER_AUTH_URL: BASE_URL,
    BETTER_AUTH_SECRET: 'test-secret-test-secret-test-secret-0000',
    ...extraEnv,
  })
  const auth = createAuth({ db, env })

  /** Call a Better Auth endpoint over HTTP, exactly like the browser does. */
  async function request(
    path: string,
    { body, cookie }: { body?: Record<string, unknown>; cookie?: string } = {},
  ) {
    const headers = new Headers({ origin: BASE_URL })
    if (body) headers.set('content-type', 'application/json')
    if (cookie) headers.set('cookie', cookie)
    return auth.handler(
      new Request(`${BASE_URL}/api/auth${path}`, {
        method: body ? 'POST' : 'GET',
        headers,
        body: body ? JSON.stringify(body) : undefined,
      }),
    )
  }

  return { auth, db, request }
}

/** Turn `Set-Cookie` response headers into a `Cookie` request header. */
export function cookieFrom(response: Response): string {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(';')[0])
    .join('; ')
}
