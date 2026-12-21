import { eq } from 'drizzle-orm'
import { beforeEach, describe, expect, it } from 'vitest'
import { account, user } from '@/db/schema'
import { cookieFrom, createTestAuth } from './test-auth'

const credentials = { name: 'Ada Lovelace', email: 'ada@example.com', password: 'correct-horse-1' }

describe('email & password authentication', () => {
  let ctx: Awaited<ReturnType<typeof createTestAuth>>

  beforeEach(async () => {
    ctx = await createTestAuth()
  })

  it('signs up a new user and starts a session', async () => {
    const response = await ctx.request('/sign-up/email', { body: credentials })
    expect(response.status).toBe(200)

    const cookie = cookieFrom(response)
    expect(cookie).toContain('better-auth.session_token=')

    const sessionResponse = await ctx.request('/get-session', { cookie })
    const session = await sessionResponse.json()
    expect(session.user).toMatchObject({ name: credentials.name, email: credentials.email })
  })

  it('stores a hashed password, never the plain text', async () => {
    await ctx.request('/sign-up/email', { body: credentials })

    const [row] = await ctx.db
      .select({ password: account.password })
      .from(account)
      .innerJoin(user, eq(account.userId, user.id))
      .where(eq(user.email, credentials.email))

    expect(row?.password).toBeTruthy()
    expect(row?.password).not.toContain(credentials.password)
  })

  it('rejects a duplicate email', async () => {
    await ctx.request('/sign-up/email', { body: credentials })
    const response = await ctx.request('/sign-up/email', { body: credentials })
    expect(response.status).toBe(422)
  })

  it('rejects passwords shorter than the minimum length', async () => {
    const response = await ctx.request('/sign-up/email', {
      body: { ...credentials, password: 'short' },
    })
    expect(response.status).toBe(400)
  })

  it('signs in with the correct password', async () => {
    await ctx.request('/sign-up/email', { body: credentials })

    const response = await ctx.request('/sign-in/email', {
      body: { email: credentials.email, password: credentials.password },
    })
    expect(response.status).toBe(200)

    const sessionResponse = await ctx.request('/get-session', { cookie: cookieFrom(response) })
    const session = await sessionResponse.json()
    expect(session.user.email).toBe(credentials.email)
  })

  it('rejects a wrong password with a generic error', async () => {
    await ctx.request('/sign-up/email', { body: credentials })

    const wrongPassword = await ctx.request('/sign-in/email', {
      body: { email: credentials.email, password: 'wrong-password' },
    })
    const unknownUser = await ctx.request('/sign-in/email', {
      body: { email: 'nobody@example.com', password: 'wrong-password' },
    })

    expect(wrongPassword.status).toBe(401)
    expect(unknownUser.status).toBe(401)
    // Same message either way, so the endpoint does not reveal which emails exist.
    expect((await wrongPassword.json()).message).toBe((await unknownUser.json()).message)
  })

  it('revokes the session server-side on sign out', async () => {
    const signUp = await ctx.request('/sign-up/email', { body: credentials })
    const cookie = cookieFrom(signUp)

    const signOut = await ctx.request('/sign-out', { body: {}, cookie })
    expect(signOut.status).toBe(200)

    // Replay the old session token: the session must be gone.
    const sessionToken = cookie.split('; ').find((c) => c.startsWith('better-auth.session_token='))
    const sessionResponse = await ctx.request('/get-session', { cookie: sessionToken })
    expect(await sessionResponse.json()).toBeNull()
  })

  it('signs other devices out immediately when they are revoked', async () => {
    const signUp = await ctx.request('/sign-up/email', { body: credentials })
    const thisDevice = cookieFrom(signUp)
    const signIn = await ctx.request('/sign-in/email', {
      body: { email: credentials.email, password: credentials.password },
    })
    // The full cookie set a browser would send, including any session cache cookie.
    const otherDevice = cookieFrom(signIn)
    const before = await ctx.request('/get-session', { cookie: otherDevice })
    expect((await before.json())?.user.email).toBe(credentials.email)

    const revoke = await ctx.request('/revoke-other-sessions', { body: {}, cookie: thisDevice })
    expect(revoke.status).toBe(200)

    const after = await ctx.request('/get-session', { cookie: otherDevice })
    expect(await after.json()).toBeNull()
    const current = await ctx.request('/get-session', { cookie: thisDevice })
    expect((await current.json())?.user.email).toBe(credentials.email)
  })

  it('returns no session for anonymous requests', async () => {
    const response = await ctx.request('/get-session')
    expect(await response.json()).toBeNull()
  })
})
