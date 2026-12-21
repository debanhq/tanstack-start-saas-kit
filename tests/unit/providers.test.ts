import { describe, expect, it } from 'vitest'
import { providerLabel } from '@/lib/auth/provider-labels'
import { getEnabledSocialProviders, getSocialProvidersConfig } from '@/lib/auth/providers'

describe('social providers', () => {
  it('enables nothing when no credentials are configured', () => {
    expect(getSocialProvidersConfig({})).toEqual({})
    expect(getEnabledSocialProviders({})).toEqual([])
  })

  it('requires both client ID and secret', () => {
    expect(getEnabledSocialProviders({ GITHUB_CLIENT_ID: 'id' })).toEqual([])
    expect(getEnabledSocialProviders({ GOOGLE_CLIENT_SECRET: 'secret' })).toEqual([])
  })

  it('enables each fully configured provider in a stable order', () => {
    const env = {
      GOOGLE_CLIENT_ID: 'google-id',
      GOOGLE_CLIENT_SECRET: 'google-secret',
      GITHUB_CLIENT_ID: 'github-id',
      GITHUB_CLIENT_SECRET: 'github-secret',
    }
    expect(getEnabledSocialProviders(env)).toEqual(['github', 'google'])
    expect(getSocialProvidersConfig(env).github).toEqual({
      clientId: 'github-id',
      clientSecret: 'github-secret',
    })
  })

  it('has human-readable labels', () => {
    expect(providerLabel('credential')).toBe('Email & password')
    expect(providerLabel('github')).toBe('GitHub')
    expect(providerLabel('discord')).toBe('Discord')
  })
})
