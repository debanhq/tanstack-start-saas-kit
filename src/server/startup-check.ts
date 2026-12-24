import { definePlugin } from 'nitro'
import { parseServerEnv, runtimeEnv } from '../lib/env'

/**
 * Nitro plugin (see vite.config.ts): a production server with a missing or development
 * configuration stops here, instead of starting and failing on the first request.
 */
export default definePlugin(() => {
  if (!import.meta.env.PROD) return
  // Cloudflare Workers have no start-up to abort; every request is refused by env.server.ts.
  if (globalThis.navigator?.userAgent === 'Cloudflare-Workers') return
  try {
    parseServerEnv(runtimeEnv())
  } catch (error) {
    console.error(`✖ Refusing to start. ${error instanceof Error ? error.message : error}`)
    process.exit(1)
  }
})
