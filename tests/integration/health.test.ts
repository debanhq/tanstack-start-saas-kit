import { migrate } from 'drizzle-orm/libsql/migrator'
import { describe, expect, it, vi } from 'vitest'
import { createDb } from '@/db/client'
import { checkDatabase } from '@/server/health.server'

describe('database health check', () => {
  it('is ok once every migration has been applied', async () => {
    const db = createDb({ url: ':memory:' })
    await migrate(db, { migrationsFolder: 'drizzle' })
    expect(await checkDatabase(db)).toEqual({ ok: true })
  })

  it('reports a database that was never migrated', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const db = createDb({ url: ':memory:' })
    expect(await checkDatabase(db)).toEqual({ ok: false, reason: 'not_migrated' })
    vi.restoreAllMocks()
  })

  it('reports a database that is missing the latest migration', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const db = createDb({ url: ':memory:' })
    await migrate(db, { migrationsFolder: 'drizzle' })
    await db.run('update __drizzle_migrations set created_at = 0')
    expect(await checkDatabase(db)).toEqual({ ok: false, reason: 'not_migrated' })
    vi.restoreAllMocks()
  })
})
