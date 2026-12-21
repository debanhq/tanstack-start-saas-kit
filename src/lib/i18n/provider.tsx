import { type ReactNode, useEffect } from 'react'
import { IntlProvider } from 'use-intl'
import type { Locale } from './config'
import { messagesByLocale } from './messages'

/** Dates are formatted in UTC so server and browser render the same text. */
export const TIME_ZONE = 'UTC'

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  // Marks the document once React has hydrated; E2E tests wait for it before interacting.
  useEffect(() => {
    document.documentElement.dataset.hydrated = 'true'
  }, [])
  return (
    <IntlProvider locale={locale} messages={messagesByLocale[locale]} timeZone={TIME_ZONE}>
      {children}
    </IntlProvider>
  )
}
