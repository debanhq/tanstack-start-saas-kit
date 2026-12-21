/**
 * Better Auth sends users back to `errorCallbackURL` with `?error=<code>` when an OAuth
 * sign-in fails. Map those codes to a message key under `auth.oauthErrors`.
 */
const KNOWN = ['account_not_linked', 'access_denied'] as const

export type OAuthErrorKey = (typeof KNOWN)[number] | 'fallback'

export function oauthErrorKey(code: string | undefined): OAuthErrorKey | null {
  if (!code) return null
  return (KNOWN as readonly string[]).includes(code) ? (code as OAuthErrorKey) : 'fallback'
}

/** Login page to return to after a failed OAuth sign-in, keeping the post-login target. */
export function oauthErrorCallbackURL(redirectTo: string): string {
  return `/login?${new URLSearchParams({ redirect: redirectTo })}`
}
