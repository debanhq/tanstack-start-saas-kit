import { describe, expect, it } from 'vitest'
import { oauthErrorCallbackURL, oauthErrorKey } from '@/lib/auth/oauth-errors'
import { messagesByLocale } from '@/lib/i18n/messages'

describe('oauthErrorKey', () => {
  it('returns nothing without an error code', () => {
    expect(oauthErrorKey(undefined)).toBeNull()
    expect(oauthErrorKey('')).toBeNull()
  })

  it('explains how to connect a provider to an existing account', () => {
    expect(oauthErrorKey('account_not_linked')).toBe('account_not_linked')
    expect(messagesByLocale.en.auth.oauthErrors.account_not_linked).toMatch(/already exists/)
  })

  it('falls back to a generic message for unknown codes', () => {
    expect(oauthErrorKey('state_mismatch')).toBe('fallback')
  })
})

describe('oauthErrorCallbackURL', () => {
  it('returns to the login page and keeps the post-login target', () => {
    expect(oauthErrorCallbackURL('/settings?tab=security')).toBe(
      '/login?redirect=%2Fsettings%3Ftab%3Dsecurity',
    )
  })
})
