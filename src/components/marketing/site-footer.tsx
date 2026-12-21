import { useTranslations } from 'use-intl'
import { siteConfig } from '@/lib/site'

export function SiteFooter() {
  const t = useTranslations('marketing.footer')
  return (
    <footer className="border-t">
      <div className="container mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-8 text-muted-foreground text-sm sm:flex-row">
        <p>{t('copyright', { year: new Date().getFullYear(), name: siteConfig.name })}</p>
        <nav className="flex gap-4">
          <a href={siteConfig.links.github} className="hover:text-foreground">
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  )
}
