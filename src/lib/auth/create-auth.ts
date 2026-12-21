import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { betterAuth } from 'better-auth'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import type { Database } from '@/db/client'
import * as schema from '@/db/schema'
import type { ServerEnv } from '@/lib/env'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from './constants'
import { getSocialProvidersConfig } from './providers'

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
      },
    },
    user: {
      deleteUser: { enabled: true },
    },
    session: {
      // Cache the session in a signed cookie for 5 minutes to skip a DB read per request.
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    advanced: {
      // The Drizzle schema ships relations, so Better Auth can use joins.
      database: { joins: true },
    },
    rateLimit: {
      // In-memory limiter (per server instance). See docs/deployment.md for multi-instance setups.
      enabled: env.AUTH_RATE_LIMIT ? env.AUTH_RATE_LIMIT === 'true' : env.NODE_ENV === 'production',
    },
    // Must stay last: lets Better Auth set cookies through TanStack Start.
    plugins: [tanstackStartCookies()],
  })
}

export type Auth = ReturnType<typeof createAuth>
export type Session = Auth['$Infer']['Session']
