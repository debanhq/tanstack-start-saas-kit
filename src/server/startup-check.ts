import { definePlugin } from 'nitro'
import { missingProxyHeaderWarning } from '../lib/auth/client-ip'
import { parseServerEnv, runtimeEnv } from '../lib/env'

/**
 * Nitro plugin (see vite.config.ts): a production server with a missing or development
 * configuration stops here, instead of starting and failing on the first request. One that does
 * not name its proxy's header starts, and says what that means behind a proxy.
 */
export default definePlugin(() => {
  if (!import.meta.env.PROD) return
  // Cloudflare Workers have no start-up to abort; every request is refused by env.server.ts.
  if (globalThis.navigator?.userAgent === 'Cloudflare-Workers') return
  try {
    const env = parseServerEnv(runtimeEnv())
    const warning = missingProxyHeaderWarning(env, import.meta.preset)
    if (warning) console.warn(warning)
  } catch (error) {
    console.error(`✖ Refusing to start. ${error instanceof Error ? error.message : error}`)
    process.exit(1)
  }
})
