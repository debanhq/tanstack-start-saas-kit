/**
 * Destructive account changes need proof of identity, not just a session cookie.
 *
 * Better Auth on its own deletes an account for any session younger than a day when the
 * request has no password, so a stolen cookie is enough. This plugin requires:
 *
 * - accounts with a password: the password, on every delete request;
 * - accounts without one (GitHub / Google): a sign-in from the last few minutes, both to
 *   delete the account and to add a password (which could then be used to delete it).
 */
import type { BetterAuthPlugin } from 'better-auth'
import { APIError, createAuthMiddleware, getSessionFromCtx } from 'better-auth/api'

/** How recent a sign-in must be to count as proof of identity. */
export const REAUTH_MAX_AGE_SECONDS = 5 * 60

export function signedInRecently(signedInAt: Date | string, now = Date.now()): boolean {
  return now - new Date(signedInAt).getTime() < REAUTH_MAX_AGE_SECONDS * 1000
}

function reauthRequired() {
  return new APIError('FORBIDDEN', {
    code: 'REAUTH_REQUIRED',
    message: 'Sign in again to confirm it is you, then retry.',
  })
}

export function reauthentication() {
  return {
    id: 'reauthentication',
    hooks: {
      before: [
        {
          matcher: (context) => context.path === '/delete-user',
          handler: createAuthMiddleware(async (ctx) => {
            const session = await getSessionFromCtx(ctx)
            if (!session) return // The endpoint answers 401.

            const credential = await ctx.context.internalAdapter.findCredentialAccount(
              session.user.id,
            )
            if (credential?.password) {
              // Better Auth verifies a password only when one is sent.
              const password: unknown = ctx.body?.password
              if (typeof password !== 'string' || password === '') {
                throw new APIError('BAD_REQUEST', {
                  code: 'PASSWORD_REQUIRED',
                  message: 'Enter your password to delete your account.',
                })
              }
              return
            }

            if (!signedInRecently(session.session.createdAt)) {
              throw reauthRequired()
            }
          }),
        },
        {
          // `setPassword` is server-only (no HTTP route, so no path to match).
          matcher: (context) => (context as { operationId?: string }).operationId === 'setPassword',
          handler: createAuthMiddleware(async (ctx) => {
            const session = await getSessionFromCtx(ctx)
            if (session && !signedInRecently(session.session.createdAt)) throw reauthRequired()
          }),
        },
        {
          // Removing the password would turn a password account into one that can be
          // deleted without it. The UI never offers this.
          matcher: (context) => context.path === '/unlink-account',
          handler: createAuthMiddleware(async (ctx) => {
            const session = await getSessionFromCtx(ctx)
            if (!session) return
            const accounts = await ctx.context.internalAdapter.findAccounts(session.user.id)
            const target = accounts.find((account) => account.id === ctx.body?.accountId)
            if (target?.providerId === 'credential') {
              throw new APIError('BAD_REQUEST', {
                code: 'PASSWORD_UNLINK_DISABLED',
                message: 'The password sign-in cannot be disconnected.',
              })
            }
          }),
        },
      ],
    },
    // Keep a stolen session from guessing the password through the delete endpoint.
    rateLimit: [{ pathMatcher: (path) => path === '/delete-user', window: 10, max: 3 }],
  } satisfies BetterAuthPlugin
}
