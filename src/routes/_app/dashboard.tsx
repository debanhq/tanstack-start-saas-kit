import { createFileRoute, Link } from '@tanstack/react-router'
import {
  ArrowUpRightIcon,
  CalendarIcon,
  CheckCircle2Icon,
  CircleIcon,
  KeyRoundIcon,
  MonitorSmartphoneIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useFormatter, useTranslations } from 'use-intl'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getTranslator } from '@/lib/i18n/translator'
import { useProviderLabel } from '@/lib/i18n/use-messages'
import { getAccountOverview } from '@/server/account.functions'

export const Route = createFileRoute('/_app/dashboard')({
  head: ({ match }) => ({
    meta: [{ title: getTranslator(match.context.locale)('meta.dashboard') }],
  }),
  loader: () => getAccountOverview(),
  component: DashboardPage,
})

function StatCard({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardDescription>{label}</CardDescription>
        <span className="text-muted-foreground [&_svg]:size-4">{icon}</span>
      </CardHeader>
      <CardContent className="font-semibold text-2xl">{value}</CardContent>
    </Card>
  )
}

function DashboardPage() {
  const t = useTranslations('overview')
  const format = useFormatter()
  const providerLabel = useProviderLabel()
  const { session } = Route.useRouteContext()
  const overview = Route.useLoaderData()
  const firstName = session.user.name.split(' ')[0] || session.user.name

  const steps = [
    { done: true, label: t('steps.account') },
    { done: overview.linkedProviders.length > 1, label: t('steps.secondMethod') },
    { done: false, label: t('steps.table') },
    { done: false, label: t('steps.deploy') },
  ]

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight">
          {t('welcome', { name: firstName })}
        </h1>
        <p className="text-muted-foreground">{t('subtitle')}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={<CalendarIcon />}
          label={t('memberSince')}
          value={format.dateTime(new Date(overview.memberSince), { dateStyle: 'medium' })}
        />
        <StatCard
          icon={<MonitorSmartphoneIcon />}
          label={t('activeSessions')}
          value={overview.activeSessions}
        />
        <StatCard
          icon={<KeyRoundIcon />}
          label={t('signInMethods')}
          value={overview.linkedProviders.length}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>{t('gettingStarted')}</CardTitle>
            <CardDescription>{t('gettingStartedDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-3 text-sm">
              {steps.map((step) => (
                <li key={step.label} className="flex items-center gap-3">
                  {step.done ? (
                    <CheckCircle2Icon className="size-4 text-primary" />
                  ) : (
                    <CircleIcon className="size-4 text-muted-foreground" />
                  )}
                  <span className={step.done ? 'text-muted-foreground line-through' : undefined}>
                    {step.label}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t('signInMethods')}</CardTitle>
            <CardDescription>{t('methodsDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {overview.linkedProviders.map((providerId) => (
              <Badge key={providerId} variant="secondary">
                {providerLabel(providerId)}
              </Badge>
            ))}
            <Button variant="link" className="h-auto px-0" asChild>
              <Link to="/settings">{t('manage')}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border-dashed">
        <CardHeader>
          <CardTitle>{t('proTitle')}</CardTitle>
          <CardDescription>{t('proDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" asChild>
            <a href="/#editions">
              {t('proLink')} <ArrowUpRightIcon />
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
