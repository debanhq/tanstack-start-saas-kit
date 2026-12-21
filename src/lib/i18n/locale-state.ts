import { getLocale } from '@/server/i18n.functions'
import { isLocale, type Locale } from './config'

let clientLocale: Locale | undefined

/**
 * Locale for the root route's `beforeLoad`. The server reads the request; the browser
 * reuses what the server rendered (`<html data-locale>`), so navigation needs no round trip.
 */
export async function currentLocale(): Promise<Locale> {
  if (typeof document !== 'undefined') {
    const rendered = document.documentElement.dataset.locale
    clientLocale ??= isLocale(rendered) ? rendered : undefined
    if (clientLocale) return clientLocale
  }
  return getLocale()
}

/** Called after the user picks a language, before invalidating the router. */
export function rememberLocale(locale: Locale) {
  clientLocale = locale
}
