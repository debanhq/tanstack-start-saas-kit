import { vi } from 'vitest'

/** An unsigned ID token: Better Auth decodes the one it receives from Google's token endpoint. */
function fakeIdToken(claims: Record<string, unknown>) {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
  return `${encode({ alg: 'none', typ: 'JWT' })}.${encode(claims)}.`
}

/**
 * Stub Google's token endpoint so the OAuth callback receives an ID token for `email` with a
 * verified address, as a real Google sign-in would. Undo with `vi.restoreAllMocks()`.
 */
export function stubGoogleTokenEndpoint(email: string) {
  const realFetch = globalThis.fetch
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = input instanceof Request ? input.url : String(input)
    if (url.startsWith('https://oauth2.googleapis.com/token')) {
      return Response.json({
        access_token: 'google-access-token',
        token_type: 'Bearer',
        expires_in: 3600,
        id_token: fakeIdToken({
          iss: 'https://accounts.google.com',
          aud: 'google-client-id',
          sub: 'google-user-1',
          email,
          email_verified: true,
          name: 'Real Owner',
          iat: Math.floor(Date.now() / 1000),
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      })
    }
    return realFetch(input, init)
  })
}
