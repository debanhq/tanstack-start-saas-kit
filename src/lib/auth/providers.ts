import type { ServerEnv } from '@/lib/env'

export const SOCIAL_PROVIDERS = ['github', 'google'] as const

export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number]

type ProviderCredentials = { clientId: string; clientSecret: string }

type ProviderEnv = Pick<
  ServerEnv,
  'GITHUB_CLIENT_ID' | 'GITHUB_CLIENT_SECRET' | 'GOOGLE_CLIENT_ID' | 'GOOGLE_CLIENT_SECRET'
>

function credentials(
  clientId: string | undefined,
  clientSecret: string | undefined,
): ProviderCredentials | undefined {
  return clientId && clientSecret ? { clientId, clientSecret } : undefined
}

/**
 * Build the Better Auth `socialProviders` option from env.
 * A provider is only enabled when both its client ID and secret are present,
 * so an unconfigured provider never shows up in the UI or the API.
 */
export function getSocialProvidersConfig(
  env: ProviderEnv,
): Partial<Record<SocialProvider, ProviderCredentials>> {
  const config: Partial<Record<SocialProvider, ProviderCredentials>> = {}
  const github = credentials(env.GITHUB_CLIENT_ID, env.GITHUB_CLIENT_SECRET)
  const google = credentials(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET)
  if (github) config.github = github
  if (google) config.google = google
  return config
}

export function getEnabledSocialProviders(env: ProviderEnv): SocialProvider[] {
  const config = getSocialProvidersConfig(env)
  return SOCIAL_PROVIDERS.filter((provider) => provider in config)
}
