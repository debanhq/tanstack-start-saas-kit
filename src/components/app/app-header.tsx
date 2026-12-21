import { Link } from '@tanstack/react-router'
import { useTranslations } from 'use-intl'
import { LanguageSwitcher } from '@/components/language-switcher'
import { Logo } from '@/components/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { type AppUser, UserMenu } from './user-menu'

const navItems = [
  { to: '/dashboard', label: 'dashboard' },
  { to: '/settings', label: 'settings' },
] as const

export function AppHeader({ user }: { user: AppUser }) {
  const t = useTranslations('ui')
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="container mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-6">
          <Logo to="/dashboard" />
          <nav className="flex items-center gap-1 text-sm">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: 'bg-muted text-foreground' }}
              >
                {t(item.label)}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          <UserMenu user={user} />
        </div>
      </div>
    </header>
  )
}
