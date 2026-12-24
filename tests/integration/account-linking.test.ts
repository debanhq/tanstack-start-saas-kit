import { eq } from 'drizzle-orm'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { account, user } from '@/db/schema'
import { stubGoogleTokenEndpoint } from './google-stub'
import { BASE_URL, cookieFrom, createTestAuth } from './test-auth'

const VICTIM_EMAIL = 'victim@example.com'

describe('social account linking', () => {
  let ctx: Awaited<ReturnType<typeof createTestAuth>>

  beforeEach(async () => {
    ctx = await createTestAuth({
      GOOGLE_CLIENT_ID: 'google-client-id',
      GOOGLE_CLIENT_SECRET: 'google-client-secret',
    })
    stubGoogleTokenEndpoint(VICTIM_EMAIL)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  /** Run the Google OAuth flow end to end and return the callback response. */
  async function signInWithGoogle() {
    const start = await ctx.request('/sign-in/social', {
      body: { provider: 'google', callbackURL: '/dashboard' },
    })
    expect(start.status).toBe(200)
    const { url } = (await start.json()) as { url: string }
    const state = new URL(url).searchParams.get('state')
    expect(state).toBeTruthy()

    return ctx.auth.handler(
      new Request(`${BASE_URL}/api/auth/callback/google?code=auth-code&state=${state}`, {
        headers: { cookie: cookieFrom(start) },
      }),
    )
  }

  it('does not link a Google sign-in to an unverified email/password account (no pre-registration takeover)', async () => {
    // The attacker registers first with the victim's email; nothing verifies it.
    const signUp = await ctx.request('/sign-up/email', {
      body: { name: 'Attacker', email: VICTIM_EMAIL, password: 'attacker-password-1' },
    })
    expect(signUp.status).toBe(200)

    // Later the real owner signs in with Google using the same address.
    const callback = await signInWithGoogle()

    expect(callback.status).toBe(302)
    expect(callback.headers.get('location')).toContain('error=account_not_linked')
    expect(cookieFrom(callback)).not.toContain('better-auth.session_token=')

    const [attacker] = await ctx.db.select().from(user).where(eq(user.email, VICTIM_EMAIL))
    const providers = await ctx.db
      .select({ providerId: account.providerId })
      .from(account)
      .where(eq(account.userId, attacker?.id ?? ''))
    expect(providers.map((row) => row.providerId)).toEqual(['credential'])
  })

  it('lets an account created with Google set a password and then sign in with it', async () => {
    const callback = await signInWithGoogle()
    const headers = new Headers({ cookie: cookieFrom(callback) })

    await ctx.auth.api.setPassword({ body: { newPassword: 'new-password-123' }, headers })
    await expect(
      ctx.auth.api.setPassword({ body: { newPassword: 'another-password-1' }, headers }),
    ).rejects.toThrow()

    const signIn = await ctx.request('/sign-in/email', {
      body: { email: VICTIM_EMAIL, password: 'new-password-123' },
    })
    expect(signIn.status).toBe(200)
  })

  it('creates a new account on a first Google sign-in', async () => {
    const callback = await signInWithGoogle()

    expect(callback.status).toBe(302)
    expect(callback.headers.get('location')).toBe('/dashboard')
    expect(cookieFrom(callback)).toContain('better-auth.session_token=')
  })
})
