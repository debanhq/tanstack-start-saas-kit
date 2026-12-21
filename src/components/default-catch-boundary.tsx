import {
  type ErrorComponentProps,
  Link,
  rootRouteId,
  useMatch,
  useRouter,
} from '@tanstack/react-router'
import { useTranslations } from 'use-intl'
import { RootIntl } from '@/components/root-intl'
import { Button } from '@/components/ui/button'

export function DefaultCatchBoundary(props: ErrorComponentProps) {
  return (
    <RootIntl>
      <CatchBoundaryContent {...props} />
    </RootIntl>
  )
}

function CatchBoundaryContent({ error }: ErrorComponentProps) {
  const t = useTranslations('system')
  const router = useRouter()
  const isRoot = useMatch({ strict: false, select: (match) => match.id === rootRouteId })

  console.error(error)

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="font-semibold text-xl">{t('errorTitle')}</h1>
      <p className="max-w-md text-muted-foreground text-sm">
        {import.meta.env.DEV && error instanceof Error ? error.message : t('errorDescription')}
      </p>
      <div className="flex gap-2">
        <Button onClick={() => router.invalidate()}>{t('tryAgain')}</Button>
        {isRoot ? (
          <Button variant="outline" asChild>
            <Link to="/">{t('home')}</Link>
          </Button>
        ) : (
          <Button variant="outline" onClick={() => router.history.back()}>
            {t('goBack')}
          </Button>
        )}
      </div>
    </div>
  )
}
