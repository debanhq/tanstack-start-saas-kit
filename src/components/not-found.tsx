import { Link } from '@tanstack/react-router'
import { useTranslations } from 'use-intl'
import { RootIntl } from '@/components/root-intl'
import { Button } from '@/components/ui/button'

export function NotFound() {
  return (
    <RootIntl>
      <NotFoundContent />
    </RootIntl>
  )
}

function NotFoundContent() {
  const t = useTranslations('system')
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="font-mono text-muted-foreground text-sm">404</p>
      <h1 className="font-semibold text-xl">{t('notFoundTitle')}</h1>
      <p className="max-w-md text-muted-foreground text-sm">{t('notFoundDescription')}</p>
      <Button asChild>
        <Link to="/">{t('backHome')}</Link>
      </Button>
    </div>
  )
}
