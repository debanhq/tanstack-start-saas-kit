import { Link } from '@tanstack/react-router'
import { useTranslations } from 'use-intl'
import { LanguageSwitcher } from '@/components/language-switcher'
import { Logo } from '@/components/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'

export function SiteHeader({ isSignedIn }: { isSignedIn: boolean }) {
  const t = useTranslations('marketing.nav')
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="container mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-6 text-muted-foreground text-sm md:flex">
            <a href="#features" className="transition-colors hover:text-foreground">
              {t('features')}
            </a>
            <a href="#editions" className="transition-colors hover:text-foreground">
              {t('editions')}
            </a>
            <a href="#faq" className="transition-colors hover:text-foreground">
              {t('faq')}
            </a>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          {isSignedIn ? (
            <Button asChild>
              <Link to="/dashboard">{t('dashboard')}</Link>
            </Button>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link to="/login">{t('signIn')}</Link>
              </Button>
              <Button asChild>
                <Link to="/signup">{t('getStarted')}</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
