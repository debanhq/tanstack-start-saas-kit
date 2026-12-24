import { describe, expect, it } from 'vitest'
import { behindUnknownProxy, CLIENT_ADDRESS_HEADER, withClientAddress } from '@/lib/auth/client-ip'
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
