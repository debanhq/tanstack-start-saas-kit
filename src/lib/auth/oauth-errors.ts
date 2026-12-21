/**
 * Better Auth sends users back to `errorCallbackURL` with `?error=<code>` when an OAuth
 * sign-in fails. Map those codes to something a user can act on.
 */
const MESSAGES: Record<string, string> = {
  account_not_linked:
    'An account with this email already exists. Sign in with your email and password, then connect this provider under Settings → Connected accounts.',
  access_denied: 'Sign-in was cancelled.',
}

const FALLBACK = 'Could not sign you in with that provider. Please try again.'

export function oauthErrorMessage(code: string | undefined): string | null {
  if (!code) return null
  return MESSAGES[code] ?? FALLBACK
}

/** Login page to return to after a failed OAuth sign-in, keeping the post-login target. */
export function oauthErrorCallbackURL(redirectTo: string): string {
  return `/login?${new URLSearchParams({ redirect: redirectTo })}`
}
