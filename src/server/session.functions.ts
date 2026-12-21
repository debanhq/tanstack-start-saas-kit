import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { auth } from '@/lib/auth/auth.server'
import { getEnabledSocialProviders } from '@/lib/auth/providers'
import { env } from '@/lib/env.server'

/** Current session or `null`. Used by route guards. */
export const getSession = createServerFn({ method: 'GET' }).handler(async () => {
  return auth.api.getSession({ headers: getRequestHeaders() })
})

/** OAuth providers that have credentials configured, so the UI can hide the rest. */
export const getAuthProviders = createServerFn({ method: 'GET' }).handler(() => {
  return getEnabledSocialProviders(env)
})
