import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { sql } from 'drizzle-orm'
import { migrate } from 'drizzle-orm/libsql/migrator'
import { afterEach, describe, expect, it } from 'vitest'
import { createDb } from '@/db/client'
import { createAuth } from '@/lib/auth/create-auth'
import { parseServerEnv } from '@/lib/env'
import { BASE_URL, cookieFrom } from './test-auth'

describe('local SQLite file database', () => {
  let dir: string | undefined

  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true })
    dir = undefined
  })

  it('waits for a lock held by another process instead of failing with SQLITE_BUSY', async () => {
    dir = mkdtempSync(join(tmpdir(), 'saas-kit-db-'))
    const url = `file:${join(dir, 'app.db')}`
    const db = createDb({ url })
    await db.run(sql`create table item (id integer primary key)`)

    // Another process (a migration, a backup, the sqlite3 CLI) holds the write lock briefly.
    const holder = spawn(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `import { createClient } from '@libsql/client'
         const client = createClient({ url: process.env.DB_URL })
         const tx = await client.transaction('write')
         await tx.execute('insert into item (id) values (1)')
         console.log('locked')
         setTimeout(async () => { await tx.commit(); client.close() }, 300)`,
      ],
      { env: { ...process.env, DB_URL: url }, stdio: ['ignore', 'pipe', 'inherit'] },
    )
    const exited = new Promise((resolve) => holder.on('exit', resolve))
    await new Promise<void>((resolve) => holder.stdout.once('data', () => resolve()))

    await expect(db.run(sql`insert into item (id) values (2)`)).resolves.toBeDefined()
    await exited
    const row = await db.get<{ total: number }>(sql`select count(*) as total from item`)
    expect(Number(row?.total)).toBe(2)
  })

  it('serves concurrent sign-ups and session reads without SQLITE_BUSY', async () => {
    dir = mkdtempSync(join(tmpdir(), 'saas-kit-db-'))
    const db = createDb({ url: `file:${join(dir, 'app.db')}` })
    await migrate(db, { migrationsFolder: 'drizzle' })
    const auth = createAuth({
      db,
      env: parseServerEnv({
        NODE_ENV: 'test',
        BETTER_AUTH_URL: BASE_URL,
        BETTER_AUTH_SECRET: 'test-secret-test-secret-test-secret-0000',
      }),
    })

    const post = (path: string, body: Record<string, unknown>) =>
      auth.handler(
        new Request(`${BASE_URL}/api/auth${path}`, {
          method: 'POST',
          headers: { origin: BASE_URL, 'content-type': 'application/json' },
          body: JSON.stringify(body),
        }),
      )

    // Like parallel browsers: every request writes (user, account, session rows) at once.
    const signUps = await Promise.all(
      Array.from({ length: 20 }, (_, index) =>
        post('/sign-up/email', {
          name: `User ${index}`,
          email: `user-${index}@example.com`,
          password: 'correct-horse-1',
        }),
      ),
    )
    expect(signUps.map((response) => response.status)).toEqual(Array(20).fill(200))

    const sessions = await Promise.all(
      signUps.map((response) =>
        auth.handler(
          new Request(`${BASE_URL}/api/auth/get-session`, {
            headers: { origin: BASE_URL, cookie: cookieFrom(response) },
          }),
        ),
      ),
    )
    const users = await Promise.all(sessions.map(async (response) => (await response.json())?.user))
    expect(users.map((user) => user?.email).sort()).toEqual(
      Array.from({ length: 20 }, (_, index) => `user-${index}@example.com`).sort(),
    )
  })
})
