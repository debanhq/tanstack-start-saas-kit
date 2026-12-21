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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { providerLabel } from '@/lib/auth/provider-labels'
import { formatDate } from '@/lib/format'
import { siteConfig } from '@/lib/site'
import { getAccountOverview } from '@/server/account.functions'

export const Route = createFileRoute('/_app/dashboard')({
  head: () => ({ meta: [{ title: 'Dashboard' }] }),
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
  const { session } = Route.useRouteContext()
  const overview = Route.useLoaderData()
  const firstName = session.user.name.split(' ')[0] || session.user.name

  const steps = [
    { done: true, label: 'Create your account' },
    { done: overview.linkedProviders.length > 1, label: 'Connect a second sign-in method' },
    { done: false, label: 'Add your first table in src/db/schema.ts' },
    { done: false, label: 'Deploy to production (see docs/deployment.md)' },
  ]

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight">Welcome back, {firstName}</h1>
        <p className="text-muted-foreground">Here is what is happening with your account.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={<CalendarIcon />}
          label="Member since"
          value={formatDate(overview.memberSince)}
        />
        <StatCard
          icon={<MonitorSmartphoneIcon />}
          label="Active sessions"
          value={overview.activeSessions}
        />
        <StatCard
          icon={<KeyRoundIcon />}
          label="Sign-in methods"
          value={overview.linkedProviders.length}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Getting started</CardTitle>
            <CardDescription>A few steps to make this starter your own.</CardDescription>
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
            <CardTitle>Sign-in methods</CardTitle>
            <CardDescription>How you can access this account.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {overview.linkedProviders.map((providerId) => (
              <Badge key={providerId} variant="secondary">
                {providerLabel(providerId)}
              </Badge>
            ))}
            <Button variant="link" className="h-auto px-0" asChild>
              <Link to="/settings">Manage in settings</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border-dashed">
        <CardHeader>
          <CardTitle>Building for teams?</CardTitle>
          <CardDescription>
            A Pro edition with organizations, RBAC, invitations, Stripe per-seat billing, audit logs
            and an admin console on top of this exact codebase is coming soon. Watch the repo for
            the release.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" asChild>
            <a href={siteConfig.links.github} target="_blank" rel="noreferrer">
              Watch on GitHub <ArrowUpRightIcon />
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
