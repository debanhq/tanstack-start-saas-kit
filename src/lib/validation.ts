import { z } from 'zod'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from './auth/constants'
import type { Messages } from './i18n/messages'

/**
 * Error messages are keys of the `validation` namespace in `src/lib/i18n/messages`, so forms
 * can show them in the user's language (`useValidationMessage()`).
 */
export type ValidationKey = keyof Messages['validation']

const message = (key: ValidationKey) => key

// Normalize before validating so pasted addresses with stray spaces still pass.
const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email(message('emailInvalid')))

const password = z
  .string()
  .min(PASSWORD_MIN_LENGTH, message('passwordTooShort'))
  .max(PASSWORD_MAX_LENGTH, message('passwordTooLong'))

const name = z.string().trim().min(1, message('nameRequired')).max(100, message('nameTooLong'))

export const signInSchema = z.object({
  email,
  password: z.string().min(1, message('passwordRequired')),
})

export const signUpSchema = z.object({ name, email, password })

export const profileSchema = z.object({ name })

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, message('currentPasswordRequired')),
    newPassword: password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: message('passwordsDoNotMatch'),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    path: ['newPassword'],
    message: message('passwordUnchanged'),
  })

/** First password for accounts that so far only sign in with OAuth. */
export const setPasswordSchema = z
  .object({
    newPassword: password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: message('passwordsDoNotMatch'),
  })

export type FieldErrors<T> = Partial<Record<keyof T, string>>

/**
 * Validate form values and return either parsed data or the first error per field.
 */
export function validateForm<S extends z.ZodType<Record<string, unknown>>>(
  schema: S,
  values: unknown,
): { success: true; data: z.output<S> } | { success: false; errors: FieldErrors<z.input<S>> } {
  const result = schema.safeParse(values)
  if (result.success) return { success: true, data: result.data }

  const errors: Record<string, string> = {}
  for (const issue of result.error.issues) {
    const key = issue.path[0]
    if (typeof key === 'string' && !(key in errors)) errors[key] = issue.message
  }
  return { success: false, errors: errors as FieldErrors<z.input<S>> }
}

/**
 * Only allow same-origin relative paths as post-login redirects (prevents open redirects).
 * Checking the first characters is not enough: browsers drop tabs and line breaks, so
 * `/<tab>/evil.example` leads to another site.
 */
export function safeRedirectPath(value: unknown, fallback = '/dashboard'): string {
  if (typeof value !== 'string' || !value.startsWith('/')) return fallback
  try {
    // Parse it the way a browser does, then keep only the path.
    const url = new URL(value, 'http://localhost')
    const path = url.pathname + url.search + url.hash
    return url.origin === 'http://localhost' && !path.startsWith('//') ? path : fallback
  } catch {
    return fallback
  }
}
