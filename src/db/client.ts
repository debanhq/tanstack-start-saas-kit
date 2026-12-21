import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import * as schema from './schema'

export type DatabaseOptions = {
  /** `file:local.db` for local SQLite, `libsql://…` for Turso, `:memory:` for tests. */
  url: string
  authToken?: string
}

export function createDb({ url, authToken }: DatabaseOptions) {
  // Local SQLite files get a single connection: libSQL 0.18 pools up to 20 connections per
  // file, and SQLite allows one writer at a time, so concurrent requests writing through
  // different connections fail with SQLITE_BUSY. libSQL runs file queries synchronously, so
  // one connection serializes them at no cost. The busy timeout covers other processes (a
  // migration, a backup) holding the lock. Remote libSQL (Turso) keeps the default pool.
  const client = createClient({
    url,
    authToken,
    ...(url.startsWith('file:') ? { concurrency: 1, timeout: 5000 } : {}),
  })
  return drizzle(client, { schema })
}

export type Database = ReturnType<typeof createDb>
