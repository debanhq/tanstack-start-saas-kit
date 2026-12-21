import { createTranslator } from 'use-intl'
import type { Locale } from './config'
import { messagesByLocale } from './messages'

/**
 * Translator for code outside React components, such as route `head()` titles.
 * Components use `useTranslations()` instead.
 */
export function getTranslator(locale: Locale) {
  return createTranslator({ locale, messages: messagesByLocale[locale] })
}
