import { describe, expect, it } from 'vitest'
import {
  behindUnknownProxy,
  CLIENT_ADDRESS_HEADER,
  missingProxyHeaderWarning,
  withClientAddress,
} from '@/lib/auth/client-ip'
import { parseServerEnv } from '@/lib/env'

const forged = () =>
  new Request('http://localhost:3000/api/auth/sign-in/email', {
    method: 'POST',
    headers: { [CLIENT_ADDRESS_HEADER]: '198.51.100.9' },
    body: '{"email":"a@example.com"}',
  })

describe('withClientAddress', () => {
  it('overwrites a client address sent by the visitor and keeps the body', async () => {
    const request = withClientAddress(forged(), '203.0.113.7')

    expect(request.headers.get(CLIENT_ADDRESS_HEADER)).toBe('203.0.113.7')
    expect(await request.text()).toBe('{"email":"a@example.com"}')
  })

  it('removes it when the server reports no address', () => {
    expect(withClientAddress(forged(), undefined).headers.has(CLIENT_ADDRESS_HEADER)).toBe(false)
  })
})

describe('behindUnknownProxy', () => {
  const forwarded = new Headers({ 'x-forwarded-for': '198.51.100.1, 198.51.100.2' })

  it('spots a proxy that forwards another address', () => {
    expect(behindUnknownProxy(forwarded, '10.0.0.5')).toBe(true)
  })

  it('stays quiet without a proxy, or when the platform already reports the client', () => {
    expect(behindUnknownProxy(new Headers(), '10.0.0.5')).toBe(false)
    expect(behindUnknownProxy(forwarded, '198.51.100.1')).toBe(false)
  })
})

describe('missingProxyHeaderWarning', () => {
  const deployed = { BETTER_AUTH_URL: 'https://app.acme-crm.com' }

  it('says what an unnamed proxy header means on a Node server', () => {
    expect(missingProxyHeaderWarning(deployed, 'node-server')).toMatch(
      /TRUSTED_IP_HEADER is not set.*share one sign-in limit/,
    )
  })

  it.each([
    ['the header is named', { ...deployed, TRUSTED_IP_HEADER: 'x-real-ip' }, 'node-server'],
    ['rate limiting is off', { ...deployed, AUTH_RATE_LIMIT: 'false' as const }, 'node-server'],
    [
      'a production build runs on this machine',
      { BETTER_AUTH_URL: 'http://localhost:3000', ALLOW_LOCALHOST_PRODUCTION: 'true' as const },
      'node-server',
    ],
    ['Vercel reports the client address', deployed, 'vercel'],
    ['Netlify reports the client address', deployed, 'netlify'],
  ])('stays quiet when %s', (_, env, preset) => {
    expect(missingProxyHeaderWarning(env, preset)).toBeUndefined()
  })
})

describe('proxy settings', () => {
  it('lower-cases the header and splits the proxy list', () => {
    const env = parseServerEnv({
      TRUSTED_IP_HEADER: 'CF-Connecting-IP',
      TRUSTED_PROXIES: ' 10.0.0.0/8, 2001:db8::/32 ,192.0.2.1',
    })

    expect(env.TRUSTED_IP_HEADER).toBe('cf-connecting-ip')
    expect(env.TRUSTED_PROXIES).toEqual(['10.0.0.0/8', '2001:db8::/32', '192.0.2.1'])
  })

  it('leaves both off by default', () => {
    const env = parseServerEnv({ TRUSTED_IP_HEADER: '', TRUSTED_PROXIES: '' })

    expect(env.TRUSTED_IP_HEADER).toBeUndefined()
    expect(env.TRUSTED_PROXIES).toEqual([])
  })

  it.each([
    { TRUSTED_PROXIES: '10.0.0.0/40' },
    { TRUSTED_PROXIES: 'my-proxy' },
    { TRUSTED_IP_HEADER: 'x-real-ip, x-forwarded-for' },
  ])('rejects %o', (settings) => {
    expect(() => parseServerEnv(settings)).toThrow(/TRUSTED_/)
  })
})
