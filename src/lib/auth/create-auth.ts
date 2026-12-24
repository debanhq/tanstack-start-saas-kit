import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { betterAuth } from 'better-auth'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import type { Database } from '@/db/client'
import * as schema from '@/db/schema'
import type { ServerEnv } from '@/lib/env'
import { ipAddressOptions } from './client-ip'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from './constants'
import { getSocialProvidersConfig } from './providers'
import { reauthentication } from './reauth'

type CreateAuthOptions = {
  db: Database
  env: ServerEnv
}

/**
 * Build a Better Auth instance. Kept free of module-level side effects so tests
 * can create isolated instances against an in-memory database.
 */
export function createAuth({ db, env }: CreateAuthOptions) {
  return betterAuth({
    appName: 'TanStack Start SaaS Kit',
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, { provider: 'sqlite', schema }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: PASSWORD_MIN_LENGTH,
      maxPasswordLength: PASSWORD_MAX_LENGTH,
    },
    socialProviders: getSocialProvidersConfig(env),
    account: {
      accountLinking: {
        enabled: true,
        trustedProviders: ['github', 'google'],
        // Only auto-link a social sign-in to an existing account whose email is verified.
        // Email/password sign-up does not verify addresses, so without this anyone could
        // register with someone else's email and take over their account once the real owner
        // signs in with GitHub or Google. Better Auth defaults to true; pinned on purpose.
        // Covered by tests/integration/account-linking.test.ts.
        requireLocalEmailVerified: true,
      },
    },
    user: {
      deleteUser: { enabled: true },
    },
    session: {
      // No cookie cache: every session check reads the session table (one indexed query), so
      // signing out, "sign out other sessions" and password changes take effect immediately
      // on every device. A cookie cache would save that query but keep revoked sessions
      // working until the cache expires.
      cookieCache: { enabled: false },
    },
    advanced: {
      // The Drizzle schema ships relations, so Better Auth can use joins.
      database: { joins: true },
      // Rate limiting counts by the connection address unless a proxy header is configured.
      ipAddress: ipAddressOptions(env),
    },
    rateLimit: {
      // In-memory limiter (per server instance). See docs/deployment.md for multi-instance setups.
      enabled: env.AUTH_RATE_LIMIT ? env.AUTH_RATE_LIMIT === 'true' : env.NODE_ENV === 'production',
    },
    // reauthentication() guards account deletion. tanstackStartCookies() must stay last: it
    // lets Better Auth set cookies through TanStack Start.
    plugins: [reauthentication(), tanstackStartCookies()],
  })
}

export type Auth = ReturnType<typeof createAuth>
export type Session = Auth['$Infer']['Session']
