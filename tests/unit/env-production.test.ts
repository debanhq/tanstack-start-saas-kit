import { describe, expect, it } from 'vitest'
import { parseServerEnv } from '@/lib/env'

const production = {
  NODE_ENV: 'production',
  BETTER_AUTH_SECRET: 'Yc0mB1v9tq2mE8o4rKxWnZs6LhPdGfJa',
  BETTER_AUTH_URL: 'https://app.acme-crm.com',
  DATABASE_URL: 'file:/data/app.db',
}

const local = { ALLOW_LOCALHOST_PRODUCTION: 'true', BETTER_AUTH_URL: 'http://localhost:3000' }

describe('production refuses development secrets and defaults', () => {
  it('accepts a real configuration', () => {
    expect(() => parseServerEnv(production)).not.toThrow()
  })

  it.each([
    ['the `npm run setup` secret', 'dev-only-Yc0mB1v9tq2mE8o4rKxWnZs6LhPdGfJa'],
    ['the test suite secret', 'test-secret-test-secret-test-secret-0000'],
    ['the E2E secret', 'e2e-only-secret-e2e-only-secret-e2e-only'],
    ['the CI secret', 'ci-only-secret-ci-only-secret-ci-only-0000'],
    ['the Better Auth default', 'better-auth-secret-12345678901234567890'],
    ['a placeholder', 'change-me-change-me-change-me-change-me'],
    ['one repeated character', 'x'.repeat(40)],
  ])('refuses %s', (_, secret) => {
    expect(() => parseServerEnv({ ...production, BETTER_AUTH_SECRET: secret })).toThrow(
      /BETTER_AUTH_SECRET/,
    )
  })

  it.each(['http://localhost:3000', 'http://127.0.0.1:3000', 'http://[::1]:3000'])(
    'refuses the BETTER_AUTH_URL %s',
    (url) => {
      expect(() => parseServerEnv({ ...production, BETTER_AUTH_URL: url })).toThrow(
        /BETTER_AUTH_URL/,
      )
    },
  )

  it.each(['file:local.db', 'file:./local.db'])('refuses the development database %s', (url) => {
    expect(() => parseServerEnv({ ...production, DATABASE_URL: url })).toThrow(/DATABASE_URL/)
  })

  it('allows development values in a production build on localhost that opts in', () => {
    expect(() =>
      parseServerEnv({
        ...production,
        ...local,
        BETTER_AUTH_SECRET: 'dev-only-Yc0mB1v9tq2mE8o4rKxWnZs6LhPdGfJa',
        DATABASE_URL: 'file:local.db',
      }),
    ).not.toThrow()
  })

  it('ignores the opt-in on a public URL', () => {
    expect(() =>
      parseServerEnv({
        ...production,
        ALLOW_LOCALHOST_PRODUCTION: 'true',
        BETTER_AUTH_SECRET: 'e2e-only-secret-e2e-only-secret-e2e-only',
      }),
    ).toThrow(/BETTER_AUTH_SECRET/)
  })

  it('leaves development and tests alone', () => {
    expect(() => parseServerEnv({ ...production, ...local, NODE_ENV: 'development' })).not.toThrow()
  })
})
