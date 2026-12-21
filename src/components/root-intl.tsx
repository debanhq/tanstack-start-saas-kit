import { rootRouteId, useRouterState } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n/config'
import { I18nProvider } from '@/lib/i18n/provider'

/**
 * Error and not-found screens can render in place of the root component, outside its
 * `I18nProvider`. Wrap them in one, using the root route's locale when it resolved.
 */
export function RootIntl({ children }: { children: ReactNode }) {
  const locale = useRouterState({
    select: (state) => {
      const root = state.matches.find((match) => match.routeId === rootRouteId)
      const value: unknown = root?.context && 'locale' in root.context ? root.context.locale : null
      return isLocale(value) ? value : DEFAULT_LOCALE
    },
  })
  return <I18nProvider locale={locale}>{children}</I18nProvider>
}
