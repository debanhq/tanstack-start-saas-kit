/**
 * Development secrets and default values that must not reach a public deployment.
 * `parseServerEnv()` rejects a production configuration that still has one.
 */

type Issue = { path: string; message: string }

type Config = {
  ALLOW_LOCALHOST_PRODUCTION?: 'true' | 'false'
  BETTER_AUTH_SECRET?: string
  BETTER_AUTH_URL?: string
  DATABASE_URL?: string
}

/** `npm run setup` writes this prefix, so its secrets are recognizable anywhere. */
export const DEV_SECRET_PREFIX = 'dev-only-'

const PLACEHOLDER_SECRET =
  /^(dev|test|e2e|ci)-|(dev|test|e2e|ci)-only|test-secret|better-auth-secret|change[-_ ]?me|replace[-_ ]?(me|this|with)|your[-_ ]?(secret|key|token)|insecure|example/i

const NEW_SECRET = 'Generate a new one with `openssl rand -base64 32`.'

export function isLoopbackUrl(url: string | undefined): boolean {
  if (!url || !URL.canParse(url)) return false
  const { hostname } = new URL(url)
  return (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname === '0.0.0.0' ||
    hostname === '[::1]' ||
    /^127(\.\d{1,3}){3}$/.test(hostname)
  )
}

/**
 * A production build running on this machine (`npm start`, Docker Compose, E2E tests):
 * both the opt-in and a localhost URL, so the flag does nothing on a public deployment.
 */
export function isLocalProduction(env: Config): boolean {
  return env.ALLOW_LOCALHOST_PRODUCTION === 'true' && isLoopbackUrl(env.BETTER_AUTH_URL)
}

export function developmentDefaultIssues(env: Config): Issue[] {
  if (isLocalProduction(env)) return []
  const issues: Issue[] = []
  const secret = env.BETTER_AUTH_SECRET

  if (secret?.startsWith(DEV_SECRET_PREFIX)) {
    issues.push({
      path: 'BETTER_AUTH_SECRET',
      message: `BETTER_AUTH_SECRET is the development secret created by \`npm run setup\`. ${NEW_SECRET}`,
    })
  } else if (secret && (PLACEHOLDER_SECRET.test(secret) || new Set(secret).size < 8)) {
    issues.push({
      path: 'BETTER_AUTH_SECRET',
      message: `BETTER_AUTH_SECRET is a placeholder or test value that others can guess. ${NEW_SECRET}`,
    })
  }

  if (isLoopbackUrl(env.BETTER_AUTH_URL)) {
    issues.push({
      path: 'BETTER_AUTH_URL',
      message:
        'BETTER_AUTH_URL still points at localhost. Set the public URL of the app. To run a production build on your own machine, also set ALLOW_LOCALHOST_PRODUCTION=true.',
    })
  }

  if (/^file:(\.\/)?local\.db($|\?)/.test(env.DATABASE_URL ?? '')) {
    issues.push({
      path: 'DATABASE_URL',
      message:
        'DATABASE_URL is the development database file:local.db. Use a path on a persistent disk (move the file there to keep its data) or a hosted database.',
    })
  }

  return issues
}
