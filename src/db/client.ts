import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import * as schema from './schema'

export type DatabaseOptions = {
  /** `file:local.db` for local SQLite, `libsql://…` for Turso, `:memory:` for tests. */
  url: string
  authToken?: string
}

export function createDb({ url, authToken }: DatabaseOptions) {
  const client = createClient({ url, authToken })
  return drizzle(client, { schema })
}

export type Database = ReturnType<typeof createDb>
