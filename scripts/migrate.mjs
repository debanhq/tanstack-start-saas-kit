/**
 * Applies pending Drizzle migrations from ./drizzle.
 *
 * Plain JavaScript with production dependencies only, so it also runs on hosts
 * that prune devDependencies (e.g. as a Railway pre-deploy command):
 *
 *   npm run db:migrate
 */
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'

const url = process.env.DATABASE_URL || 'file:local.db'
const authToken = process.env.DATABASE_AUTH_TOKEN || undefined

const client = createClient({ url, authToken })

try {
  await migrate(drizzle(client), { migrationsFolder: 'drizzle' })
  console.info(`✔ Migrations applied to ${url.replace(/\/\/[^@]*@/, '//***@')}`)
} catch (error) {
  console.error('✖ Migration failed:', error)
  process.exitCode = 1
} finally {
  client.close()
}
