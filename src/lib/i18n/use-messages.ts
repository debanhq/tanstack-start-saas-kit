import { useLocale, useTranslations } from 'use-intl'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@/lib/auth/constants'
import { providerLabel } from '@/lib/auth/provider-labels'
import type { ValidationKey } from '@/lib/validation'
import { messagesByLocale } from './messages'

type ApiErrorCode = keyof (typeof messagesByLocale)['en']['apiErrors']

function isApiErrorCode(code: unknown): code is ApiErrorCode {
  return typeof code === 'string' && code in messagesByLocale.en.apiErrors
}

function isValidationKey(key: string): key is ValidationKey {
  return key in messagesByLocale.en.validation
}

/**
 * Message for a Better Auth client error. Known codes are translated; otherwise English
 * users see the server's message and everyone else the translated fallback.
 */
export function useApiErrorMessage() {
  const t = useTranslations('apiErrors')
  const locale = useLocale()
  return (error: { code?: string; message?: string } | null | undefined, fallback: string) => {
    if (isApiErrorCode(error?.code)) return t(error.code)
    return (locale === 'en' && error?.message) || fallback
  }
}

/** Translate a validation key returned by the schemas in `src/lib/validation.ts`. */
export function useValidationMessage() {
  const t = useTranslations('validation')
  return (key: string | undefined) => {
    if (!key) return undefined
    if (!isValidationKey(key)) return key
    return t(key, { min: PASSWORD_MIN_LENGTH, max: PASSWORD_MAX_LENGTH })
  }
}

/** Display name for a Better Auth provider ID (brand names stay as they are). */
export function useProviderLabel() {
  const t = useTranslations('account')
  return (providerId: string) =>
    providerId === 'credential' ? t('credential') : providerLabel(providerId)
}
