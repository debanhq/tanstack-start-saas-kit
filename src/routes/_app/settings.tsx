import { createFileRoute } from '@tanstack/react-router'
import { useTranslations } from 'use-intl'
import { ConnectedAccounts } from '@/components/settings/connected-accounts'
import { DeleteAccount } from '@/components/settings/delete-account'
import { PasswordForm } from '@/components/settings/password-form'
import { ProfileForm } from '@/components/settings/profile-form'
import { SessionsCard } from '@/components/settings/sessions-card'
import { SetPasswordForm } from '@/components/settings/set-password-form'
import { getTranslator } from '@/lib/i18n/translator'
import { getAccountOverview } from '@/server/account.functions'
import { getAuthProviders } from '@/server/session.functions'

export const Route = createFileRoute('/_app/settings')({
  head: ({ match }) => ({
    meta: [{ title: getTranslator(match.context.locale)('meta.settings') }],
  }),
  loader: async () => {
    const [overview, providers] = await Promise.all([getAccountOverview(), getAuthProviders()])
    return { overview, providers }
  },
  component: SettingsPage,
})

function SettingsPage() {
  const t = useTranslations('account')
  const { session } = Route.useRouteContext()
  const { overview, providers } = Route.useLoaderData()

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight">{t('title')}</h1>
        <p className="text-muted-foreground">{t('subtitle')}</p>
      </div>
      <div className="grid gap-6">
        <ProfileForm user={session.user} />
        {overview.hasPassword ? <PasswordForm /> : <SetPasswordForm email={session.user.email} />}
        <ConnectedAccounts
          availableProviders={providers}
          linkedAccounts={overview.linkedAccounts}
        />
        <SessionsCard activeSessions={overview.activeSessions} />
        <DeleteAccount hasPassword={overview.hasPassword} />
      </div>
    </div>
  )
}
