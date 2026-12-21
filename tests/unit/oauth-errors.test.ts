import { describe, expect, it } from 'vitest'
import { oauthErrorCallbackURL, oauthErrorMessage } from '@/lib/auth/oauth-errors'

describe('oauthErrorMessage', () => {
  it('returns nothing without an error code', () => {
    expect(oauthErrorMessage(undefined)).toBeNull()
    expect(oauthErrorMessage('')).toBeNull()
  })

  it('explains how to connect a provider to an existing account', () => {
    expect(oauthErrorMessage('account_not_linked')).toMatch(/already exists/)
  })

  it('falls back to a generic message for unknown codes', () => {
    expect(oauthErrorMessage('state_mismatch')).toMatch(/Please try again/)
  })
})

describe('oauthErrorCallbackURL', () => {
  it('returns to the login page and keeps the post-login target', () => {
    expect(oauthErrorCallbackURL('/settings?tab=security')).toBe(
      '/login?redirect=%2Fsettings%3Ftab%3Dsecurity',
    )
  })
})
