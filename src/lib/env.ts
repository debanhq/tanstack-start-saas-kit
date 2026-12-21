import { z } from 'zod'

/**
 * Treat empty strings (e.g. `GITHUB_CLIENT_ID=` in a copied `.env.example`) as "not set".
 */
const optionalString = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().optional(),
)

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
          'BETTER_AUTH_SECRET must be set to at least 32 characters in production. Generate one with `npx auth@latest secret`.',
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
  })
  .transform((env) => ({ ...env, DATABASE_URL: env.DATABASE_URL ?? 'file:local.db' }))

export type ServerEnv = z.output<typeof serverEnvSchema>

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
