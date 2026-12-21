import { sql } from 'drizzle-orm'
import type { Database } from '@/db/client'
import journal from '../../drizzle/meta/_journal.json'

/** Timestamp of the newest migration shipped with this build. */
const LATEST_MIGRATION = Math.max(...journal.entries.map((entry) => entry.when))

export type DatabaseHealth = { ok: true } | { ok: false; reason: 'unreachable' | 'not_migrated' }

/**
 * Check that the database is reachable and that every migration bundled with this
 * build has been applied. `select 1` alone passes on an empty database, which hides
 * a deploy that never ran `npm run db:migrate`.
 */
export async function checkDatabase(db: Database): Promise<DatabaseHealth> {
  try {
    await db.run(sql`select 1`)
  } catch (error) {
    console.error('[health] database unreachable', error)
    return { ok: false, reason: 'unreachable' }
  }

  try {
    const row = await db.get<{ latest: number | null }>(
      sql`select max(created_at) as latest from __drizzle_migrations`,
    )
    if (row && Number(row.latest) >= LATEST_MIGRATION) return { ok: true }
  } catch {
    // The migrations table does not exist yet: nothing has been migrated.
  }
  console.error('[health] database is missing migrations; run `npm run db:migrate`')
  return { ok: false, reason: 'not_migrated' }
}
