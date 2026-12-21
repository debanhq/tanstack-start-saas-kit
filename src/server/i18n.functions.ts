import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders, setCookie } from '@tanstack/react-start/server'
import { z } from 'zod'
import { LOCALE_COOKIE, LOCALES, localeFromHeaders } from '@/lib/i18n/config'

/** The request's locale: `locale` cookie, then `Accept-Language`, then English. */
export const getLocale = createServerFn({ method: 'GET' }).handler(() =>
  localeFromHeaders(getRequestHeaders()),
)

export const setLocale = createServerFn({ method: 'POST' })
  .validator(z.object({ locale: z.enum(LOCALES) }))
  .handler(({ data }) => {
    setCookie(LOCALE_COOKIE, data.locale, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
      httpOnly: false,
    })
    return data.locale
  })
