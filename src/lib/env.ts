import { isIP } from 'node:net'
import { z } from 'zod'
import { developmentDefaultIssues } from './production-defaults'

/**
 * Treat empty strings (e.g. `GITHUB_CLIENT_ID=` in a copied `.env.example`) as "not set".
 */
const optionalString = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().optional(),
)

/** An IP address, or a CIDR range such as `10.0.0.0/8`. */
function isAddressOrRange(value: string): boolean {
  const [address = '', prefix, ...rest] = value.split('/')
  const family = isIP(address)
  if (family === 0 || rest.length > 0) return false
  if (prefix === undefined) return true
  return /^\d{1,3}$/.test(prefix) && Number(prefix) <= (family === 4 ? 32 : 128)
}

const addressList = optionalString.transform((value, ctx) => {
  const entries = (value ?? '').split(',').flatMap((entry) => entry.trim() || [])
  for (const entry of entries) {
    if (!isAddressOrRange(entry)) {
      ctx.addIssue({ code: 'custom', message: `"${entry}" is not an IP address or CIDR range.` })
    }
  }
  return entries
})

export const serverEnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    /** Required in production. Defaults to `file:local.db` everywhere else. */
    DATABASE_URL: optionalString,
    DATABASE_AUTH_TOKEN: optionalString,
    BETTER_AUTH_SECRET: optionalString,
    BETTER_AUTH_URL: optionalString.pipe(z.url().optional()),
    /** Override Better Auth rate limiting. Defaults to on in production, off elsewhere. */
    AUTH_RATE_LIMIT: z.preprocess(
      (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
      z.enum(['true', 'false']).optional(),
    ),
    /** The header your reverse proxy puts the client IP in, e.g. `x-real-ip`. */
    TRUSTED_IP_HEADER: optionalString.pipe(
      z
        .string()
        .regex(/^[A-Za-z0-9-]+$/, 'TRUSTED_IP_HEADER must be a single header name, e.g. x-real-ip.')
        .toLowerCase()
        .optional(),
    ),
    /** IPs or CIDR ranges of your proxies, skipped when reading a list such as `x-forwarded-for`. */
    TRUSTED_PROXIES: addressList,
    /** Lets a production build run on localhost with development values. See docs/deployment.md. */
    ALLOW_LOCALHOST_PRODUCTION: z.preprocess(
      (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
      z.enum(['true', 'false']).optional(),
    ),
    GITHUB_CLIENT_ID: optionalString,
    GITHUB_CLIENT_SECRET: optionalString,
    GOOGLE_CLIENT_ID: optionalString,
    GOOGLE_CLIENT_SECRET: optionalString,
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== 'production') return
    if (!env.BETTER_AUTH_SECRET || env.BETTER_AUTH_SECRET.length < 32) {
      ctx.addIssue({
        code: 'custom',
        path: ['BETTER_AUTH_SECRET'],
        message:
          'BETTER_AUTH_SECRET must be set to at least 32 characters in production. Generate one with `openssl rand -base64 32`.',
      })
    }
    if (!env.BETTER_AUTH_URL) {
      ctx.addIssue({
        code: 'custom',
        path: ['BETTER_AUTH_URL'],
        message:
          'BETTER_AUTH_URL must be set to the public URL of the app in production, e.g. https://app.example.com.',
      })
    }
    if (!env.DATABASE_URL) {
      ctx.addIssue({
        code: 'custom',
        path: ['DATABASE_URL'],
        message:
          'DATABASE_URL must be set in production (file:/data/app.db on a persistent volume, or libsql://… for Turso).',
      })
    }
    for (const { path, message } of developmentDefaultIssues(env)) {
      ctx.addIssue({ code: 'custom', path: [path], message })
    }
  })
  .transform((env) => ({ ...env, DATABASE_URL: env.DATABASE_URL ?? 'file:local.db' }))

export type ServerEnv = z.output<typeof serverEnvSchema>

/**
 * The process environment of this server. A built server is a production server whatever
 * `NODE_ENV` says: `npm start` does not set it, and without it the checks below would be
 * skipped and Better Auth would sign cookies with its public default secret.
 */
export function runtimeEnv(): Record<string, string | undefined> {
  const built = import.meta.env?.PROD
  return built ? { ...process.env, NODE_ENV: 'production' } : process.env
}

/**
 * Parse and validate server environment variables.
 * Throws a readable error listing every invalid variable.
 */
export function parseServerEnv(source: Record<string, string | undefined>): ServerEnv {
  const result = serverEnvSchema.safeParse(source)
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n')
    throw new Error(`Invalid environment variables:\n${details}`)
  }
  return result.data
}
