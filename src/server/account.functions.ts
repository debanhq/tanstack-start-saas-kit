import { createServerFn } from '@tanstack/react-start'
import { and, count, eq, gt } from 'drizzle-orm'
import { db } from '@/db/index.server'
import { account, session } from '@/db/schema'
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
