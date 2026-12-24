import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { isAPIError } from 'better-auth/api'
import { and, count, eq, gt } from 'drizzle-orm'
import { db } from '@/db/index.server'
import { account, session } from '@/db/schema'
import { auth } from '@/lib/auth/auth.server'
import { setPasswordSchema } from '@/lib/validation'
import { authMiddleware } from './auth-middleware'

export type LinkedAccount = {
  /** Better Auth account row ID (needed to unlink). */
  id: string
  /** Provider ID, e.g. `credential`, `github`, `google`. */
  providerId: string
}

export type AccountOverview = {
  linkedAccounts: LinkedAccount[]
  /** Unique provider IDs linked to the user, sorted. */
  linkedProviders: string[]
  hasPassword: boolean
  activeSessions: number
  memberSince: string
}

/** Summary of the signed-in user's account, scoped by the session's user ID. */
export const getAccountOverview = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<AccountOverview> => {
    const userId = context.session.user.id

    const [accounts, sessionCount] = await Promise.all([
      db
        .select({ id: account.id, providerId: account.providerId })
        .from(account)
        .where(eq(account.userId, userId)),
      db
        .select({ value: count() })
        .from(session)
        .where(and(eq(session.userId, userId), gt(session.expiresAt, new Date()))),
    ])

    const linkedProviders = [...new Set(accounts.map((row) => row.providerId))].sort()

    return {
      linkedAccounts: accounts,
      linkedProviders,
      hasPassword: linkedProviders.includes('credential'),
      activeSessions: sessionCount[0]?.value ?? 0,
      memberSince: context.session.user.createdAt.toISOString(),
    }
  })

/**
 * Add an email/password sign-in to an account that so far only uses OAuth.
 * Better Auth only exposes `setPassword` on the server; it applies to the session's user
 * and refuses to overwrite an existing password. Needs a recent sign-in (see `reauth.ts`).
 */
export const setPassword = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: unknown) => setPasswordSchema.parse(data))
  .handler(async ({ data }) => {
    try {
      await auth.api.setPassword({
        body: { newPassword: data.newPassword },
        headers: getRequestHeaders(),
      })
    } catch (error) {
      if (isAPIError(error)) {
        if (error.body?.code === 'REAUTH_REQUIRED') return { ok: false as const }
        throw new Error(error.message)
      }
      throw error
    }
    return { ok: true as const }
  })
