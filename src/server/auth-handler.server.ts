import { getRequestIP } from '@tanstack/react-start/server'
import { auth } from '@/lib/auth/auth.server'
import { behindUnknownProxy, withClientAddress } from '@/lib/auth/client-ip'
import { env } from '@/lib/env.server'

let warnedAboutProxy = false

/** Run Better Auth with the client address its rate limiter may trust (see client-ip.ts). */
export function handleAuthRequest(request: Request): Promise<Response> {
  const address = getRequestIP()

  if (
    !warnedAboutProxy &&
    env.NODE_ENV === 'production' &&
    !env.TRUSTED_IP_HEADER &&
    behindUnknownProxy(request.headers, address)
  ) {
    warnedAboutProxy = true
    console.warn(
      '[auth] Requests arrive through a proxy, but TRUSTED_IP_HEADER is not set: every visitor behind it shares one sign-in rate limit. See docs/deployment.md#behind-a-proxy.',
    )
  }

  return auth.handler(withClientAddress(request, address))
}
