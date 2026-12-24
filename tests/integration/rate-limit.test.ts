import { describe, expect, it } from 'vitest'
import { CLIENT_ADDRESS_HEADER, withClientAddress } from '@/lib/auth/client-ip'
import { BASE_URL, createTestAuth } from './test-auth'

type TestContext = Awaited<ReturnType<typeof createTestAuth>>

const limited = (env: Record<string, string> = {}) =>
  createTestAuth({ AUTH_RATE_LIMIT: 'true', ...env })

/** A wrong-password sign-in, as the auth route passes it on: from `address`, with `headers`. */
async function attempt(ctx: TestContext, address: string, headers: Record<string, string> = {}) {
  const request = new Request(`${BASE_URL}/api/auth/sign-in/email`, {
    method: 'POST',
    headers: { origin: BASE_URL, 'content-type': 'application/json', ...headers },
    body: JSON.stringify({ email: 'victim@example.com', password: 'wrong-password' }),
  })
  return (await ctx.auth.handler(withClientAddress(request, address))).status
}

async function attempts(ctx: TestContext, headersFor: (i: number) => Record<string, string>) {
  const statuses: number[] = []
  for (let i = 0; i < 10; i++) statuses.push(await attempt(ctx, '203.0.113.7', headersFor(i)))
  return statuses
}

describe('sign-in rate limit', () => {
  it.each(['x-forwarded-for', 'x-real-ip', 'cf-connecting-ip', CLIENT_ADDRESS_HEADER])(
    'cannot be reset by a forged %s header',
    async (header) => {
      const statuses = await attempts(await limited(), (i) => ({ [header]: `198.51.100.${i}` }))
      expect(statuses).toContain(429)
    },
  )

  it('counts each connection address separately', async () => {
    const ctx = await limited()
    await attempts(ctx, () => ({}))

    expect(await attempt(ctx, '203.0.113.8')).toBe(401)
  })

  it('counts by the configured proxy header', async () => {
    const ctx = await limited({ TRUSTED_IP_HEADER: 'X-Real-IP' })
    // Every request comes from the proxy; the header tells the visitors apart.
    const first = await attempts(ctx, () => ({ 'x-real-ip': '198.51.100.1' }))

    expect(first).toContain(429)
    expect(await attempt(ctx, '203.0.113.7', { 'x-real-ip': '198.51.100.2' })).toBe(401)
  })

  it('skips trusted proxies in a forwarded list, so a forged first entry has no effect', async () => {
    const ctx = await limited({
      TRUSTED_IP_HEADER: 'x-forwarded-for',
      TRUSTED_PROXIES: '10.0.0.0/8',
    })
    const statuses = await attempts(ctx, (i) => ({
      'x-forwarded-for': `192.0.2.${i}, 198.51.100.1, 10.0.0.5`,
    }))

    expect(statuses).toContain(429)
  })
})
