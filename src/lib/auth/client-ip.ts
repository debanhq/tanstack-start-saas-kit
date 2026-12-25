/**
 * The client address the sign-in rate limiter counts by.
 *
 * A request header is only as trustworthy as whatever set it: a visitor can send any
 * `x-forwarded-for` they like, and a new value would mean a fresh limit. So by default the
 * limiter counts by the address of the connection itself (on Vercel, Netlify and Cloudflare,
 * the address the platform reports) and reads a header only when `TRUSTED_IP_HEADER` names it.
 *
 * On Vercel that address is not a socket address: Nitro's Vercel preset takes the first entry
 * of `x-forwarded-for`. That is safe only because Vercel overwrites the header a visitor sends.
 * If another proxy sits in front of Vercel, the entry is what Vercel makes of it: see
 * "Behind a proxy" in docs/deployment.md.
 */
import type { ServerEnv } from '@/lib/env'
import { isLocalProduction } from '../production-defaults'

/** Internal header: always overwritten by `withClientAddress()`, never taken from a visitor. */
export const CLIENT_ADDRESS_HEADER = 'x-kit-client-address'

/** Better Auth's `advanced.ipAddress` options. */
export function ipAddressOptions(env: Pick<ServerEnv, 'TRUSTED_IP_HEADER' | 'TRUSTED_PROXIES'>) {
  return {
    // The connection address is the fallback when the proxy's header is missing.
    ipAddressHeaders: env.TRUSTED_IP_HEADER
      ? [env.TRUSTED_IP_HEADER, CLIENT_ADDRESS_HEADER]
      : [CLIENT_ADDRESS_HEADER],
    trustedProxies: env.TRUSTED_PROXIES,
  }
}

/** A copy of the request that carries the connection's address for Better Auth. */
export function withClientAddress(request: Request, address: string | undefined): Request {
  const headers = new Headers(request.headers)
  if (address) headers.set(CLIENT_ADDRESS_HEADER, address)
  else headers.delete(CLIENT_ADDRESS_HEADER)

  // Built from the parts: the server's request object is not a `Request` that can be copied.
  const init: RequestInit & { duplex?: 'half' } = {
    method: request.method,
    headers,
    signal: request.signal,
  }
  if (request.body) {
    init.body = request.body
    init.duplex = 'half'
  }
  return new Request(request.url, init)
}

/**
 * True when the request came through a proxy that the app was not told about: it forwards a
 * client address that is not the connection's. All visitors then share the proxy's limit.
 */
export function behindUnknownProxy(headers: Headers, address: string | undefined): boolean {
  const forwarded = headers.get('x-forwarded-for')
  if (!address || !forwarded) return false
  return !forwarded.split(',').some((entry) => entry.trim() === address)
}

/**
 * The line a server logs at start-up when it has not been told its proxy's header, or undefined
 * when there is nothing to say. `preset` is Nitro's build target: Vercel and Netlify report the
 * visitor's address themselves.
 */
export function missingProxyHeaderWarning(
  env: Pick<
    ServerEnv,
    'TRUSTED_IP_HEADER' | 'AUTH_RATE_LIMIT' | 'ALLOW_LOCALHOST_PRODUCTION' | 'BETTER_AUTH_URL'
  >,
  preset: string | undefined,
): string | undefined {
  if (env.TRUSTED_IP_HEADER || env.AUTH_RATE_LIMIT === 'false' || isLocalProduction(env)) return
  if (/^(vercel|netlify)/.test(preset ?? '')) return
  return '[auth] TRUSTED_IP_HEADER is not set. Behind a reverse proxy (Railway, nginx, Caddy, Cloudflare) all visitors share one sign-in limit of 3 attempts every 10 seconds. If visitors connect to this server directly, ignore this. See docs/deployment.md#behind-a-proxy.'
}
