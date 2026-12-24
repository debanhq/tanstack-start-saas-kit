import { eq } from 'drizzle-orm'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { account, session, user } from '@/db/schema'
import { stubGoogleTokenEndpoint } from './google-stub'
import { BASE_URL, cookieFrom, createTestAuth } from './test-auth'

const credentials = { name: 'Ada Lovelace', email: 'ada@example.com', password: 'correct-horse-1' }

type TestContext = Awaited<ReturnType<typeof createTestAuth>>

const userCount = async (ctx: TestContext) => (await ctx.db.select().from(user)).length

/** Make every session look like the sign-in happened `minutes` ago. */
const ageSessions = (ctx: TestContext, minutes: number) =>
  ctx.db.update(session).set({ createdAt: new Date(Date.now() - minutes * 60_000) })

describe('deleting an account with a password', () => {
  let ctx: TestContext
  let cookie: string

  beforeEach(async () => {
    ctx = await createTestAuth()
    cookie = cookieFrom(await ctx.request('/sign-up/email', { body: credentials }))
  })

  it.each([
    ['no password', {}],
    ['an empty password', { password: '' }],
  ])('is refused with %s, even right after signing in', async (_, body) => {
    const response = await ctx.request('/delete-user', { cookie, body })

    expect(response.status).toBe(400)
    expect((await response.json()).code).toBe('PASSWORD_REQUIRED')
    expect(await userCount(ctx)).toBe(1)
  })

  it('is refused with a wrong password', async () => {
    const response = await ctx.request('/delete-user', {
      cookie,
      body: { password: 'wrong-password' },
    })

    expect(response.status).toBe(400)
    expect((await response.json()).code).toBe('INVALID_PASSWORD')
    expect(await userCount(ctx)).toBe(1)
  })

  it('works with the correct password', async () => {
    const response = await ctx.request('/delete-user', {
      cookie,
      body: { password: credentials.password },
    })

    expect(response.status).toBe(200)
    expect(await userCount(ctx)).toBe(0)
  })

  it('cannot be made passwordless by unlinking the password sign-in', async () => {
    const [credential] = await ctx.db.select().from(account)
    await ctx.db.insert(account).values({
      id: 'linked-github',
      accountId: 'github-1',
      providerId: 'github',
      userId: credential?.userId ?? '',
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const response = await ctx.request('/unlink-account', {
      cookie,
      body: { accountId: credential?.id },
    })

    expect(response.status).toBe(400)
    const providers = await ctx.db.select({ id: account.providerId }).from(account)
    expect(providers.map((row) => row.id).sort()).toEqual(['credential', 'github'])
  })
})

describe('deleting an account without a password', () => {
  let ctx: TestContext

  beforeEach(async () => {
    ctx = await createTestAuth({
      GOOGLE_CLIENT_ID: 'google-client-id',
      GOOGLE_CLIENT_SECRET: 'google-client-secret',
    })
    stubGoogleTokenEndpoint(credentials.email)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  async function signInWithGoogle() {
    const start = await ctx.request('/sign-in/social', {
      body: { provider: 'google', callbackURL: '/dashboard' },
    })
    const { url } = (await start.json()) as { url: string }
    const state = new URL(url).searchParams.get('state')
    const callback = await ctx.auth.handler(
      new Request(`${BASE_URL}/api/auth/callback/google?code=auth-code&state=${state}`, {
        headers: { cookie: cookieFrom(start) },
      }),
    )
    return cookieFrom(callback)
  }

  it('is refused once the sign-in is older than a few minutes', async () => {
    const cookie = await signInWithGoogle()
    await ageSessions(ctx, 10)

    const response = await ctx.request('/delete-user', { cookie, body: {} })

    expect(response.status).toBe(403)
    expect((await response.json()).code).toBe('REAUTH_REQUIRED')
    expect(await userCount(ctx)).toBe(1)
  })

  it('works after signing in again', async () => {
    await signInWithGoogle()
    await ageSessions(ctx, 10)
    const cookie = await signInWithGoogle()

    const response = await ctx.request('/delete-user', { cookie, body: {} })

    expect(response.status).toBe(200)
    expect(await userCount(ctx)).toBe(0)
  })

  it('cannot be bypassed by adding a password with an old session', async () => {
    const cookie = await signInWithGoogle()
    await ageSessions(ctx, 10)

    await expect(
      ctx.auth.api.setPassword({
        body: { newPassword: 'attacker-password-1' },
        headers: new Headers({ cookie }),
      }),
    ).rejects.toMatchObject({ body: { code: 'REAUTH_REQUIRED' } })

    const rows = await ctx.db.select().from(account).where(eq(account.providerId, 'credential'))
    expect(rows).toEqual([])
  })
})
