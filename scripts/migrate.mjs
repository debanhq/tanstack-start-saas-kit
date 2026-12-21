/**
 * Applies pending Drizzle migrations from ./drizzle.
 *
 * Plain JavaScript with production dependencies only, so it also runs on hosts
 * that prune devDependencies (e.g. in Railway's start command):
 *
 *   npm run db:migrate
 */
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'

const configuredUrl = process.env.DATABASE_URL?.trim()
if (!configuredUrl && process.env.NODE_ENV === 'production') {
  console.error('✖ DATABASE_URL must be set in production. Refusing to fall back to file:local.db.')
  process.exit(1)
}
const url = configuredUrl || 'file:local.db'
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
