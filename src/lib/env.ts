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
    DATABASE_URL: z.preprocess(
      (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
      z.string().default('file:local.db'),
    ),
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
  })

export type ServerEnv = z.infer<typeof serverEnvSchema>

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
