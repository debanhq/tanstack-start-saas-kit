import { describe, expect, it } from 'vitest'
import { parseServerEnv } from '@/lib/env'

describe('parseServerEnv', () => {
  it('applies local-development defaults', () => {
    const env = parseServerEnv({})
    expect(env.NODE_ENV).toBe('development')
    expect(env.DATABASE_URL).toBe('file:local.db')
    expect(env.BETTER_AUTH_SECRET).toBeUndefined()
  })

  it('treats empty strings as unset', () => {
    const env = parseServerEnv({ DATABASE_URL: '', GITHUB_CLIENT_ID: '  ', BETTER_AUTH_URL: '' })
    expect(env.DATABASE_URL).toBe('file:local.db')
    expect(env.GITHUB_CLIENT_ID).toBeUndefined()
    expect(env.BETTER_AUTH_URL).toBeUndefined()
  })

  it('rejects an invalid BETTER_AUTH_URL', () => {
    expect(() => parseServerEnv({ BETTER_AUTH_URL: 'not a url' })).toThrow(/BETTER_AUTH_URL/)
  })

  it('requires a strong BETTER_AUTH_SECRET in production', () => {
    expect(() => parseServerEnv({ NODE_ENV: 'production' })).toThrow(/BETTER_AUTH_SECRET/)
    expect(() => parseServerEnv({ NODE_ENV: 'production', BETTER_AUTH_SECRET: 'short' })).toThrow(
      /at least 32 characters/,
    )
    expect(
      parseServerEnv({ NODE_ENV: 'production', BETTER_AUTH_SECRET: 'x'.repeat(32) })
        .BETTER_AUTH_SECRET,
    ).toHaveLength(32)
  })

  it('accepts only "true" or "false" for AUTH_RATE_LIMIT', () => {
    expect(parseServerEnv({ AUTH_RATE_LIMIT: 'false' }).AUTH_RATE_LIMIT).toBe('false')
    expect(parseServerEnv({ AUTH_RATE_LIMIT: '' }).AUTH_RATE_LIMIT).toBeUndefined()
    expect(() => parseServerEnv({ AUTH_RATE_LIMIT: 'yes' })).toThrow(/AUTH_RATE_LIMIT/)
  })
})
