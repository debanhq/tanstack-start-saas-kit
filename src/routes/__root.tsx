import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { LOCALE_TAGS } from '@/lib/i18n/config'
import { currentLocale } from '@/lib/i18n/locale-state'
import { I18nProvider } from '@/lib/i18n/provider'
import { getTranslator } from '@/lib/i18n/translator'
import { siteConfig } from '@/lib/site'
import { themeInitScript } from '@/lib/theme'
import appCss from '@/styles.css?url'

export const Route = createRootRoute({
  // Resolve the UI language for every page: `locale` cookie, then Accept-Language.
  beforeLoad: async () => ({ locale: await currentLocale() }),
  // Pages are rendered per user (session-dependent), so shared caches and CDNs must not
  // store them. See the TanStack Start authentication guide.
  headers: () => ({ 'Cache-Control': 'private, no-store' }),
  head: ({ match }) => {
    const t = getTranslator(match.context.locale)
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { title: `${siteConfig.name} — ${t('meta.tagline')}` },
        { name: 'description', content: t('meta.description') },
        { property: 'og:title', content: siteConfig.name },
        { property: 'og:description', content: t('meta.description') },
        { property: 'og:type', content: 'website' },
      ],
      links: [
        { rel: 'stylesheet', href: appCss },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      ],
    }
  },
  shellComponent: RootDocument,
  component: RootComponent,
})

function RootComponent() {
  const { locale } = Route.useRouteContext()
  return (
    <I18nProvider locale={locale}>
      <ThemeProvider>
        <Outlet />
        <Toaster richColors closeButton />
      </ThemeProvider>
    </I18nProvider>
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  const { locale } = Route.useRouteContext()
  return (
    // `themeInitScript` toggles the `dark` class before hydration.
    <html lang={LOCALE_TAGS[locale]} data-locale={locale} suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static, trusted theme bootstrap script */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <HeadContent />
      </head>
      <body className="min-h-screen antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  )
}
