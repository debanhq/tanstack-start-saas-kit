import { definePlugin } from 'nitro'
import { runtimeEnv } from '../lib/env'
import { redactConsole } from '../lib/server-log'

/**
 * Nitro plugin (see vite.config.ts): from start-up on, query values and database credentials
 * are removed from whatever the server writes with `console`. See src/lib/server-log.ts.
 */
export default definePlugin(() => {
  const env = runtimeEnv()
  redactConsole(console, { url: env.DATABASE_URL, authToken: env.DATABASE_AUTH_TOKEN })
})
