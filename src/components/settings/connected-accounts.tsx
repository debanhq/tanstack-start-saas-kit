import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'sonner'
import { GitHubIcon, GoogleIcon } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { authClient } from '@/lib/auth/client'
import { providerLabel } from '@/lib/auth/provider-labels'
import type { SocialProvider } from '@/lib/auth/providers'
import type { LinkedAccount } from '@/server/account.functions'

const ICONS: Record<SocialProvider, typeof GitHubIcon> = { github: GitHubIcon, google: GoogleIcon }

type ConnectedAccountsProps = {
  /** OAuth providers configured on the server. */
  availableProviders: SocialProvider[]
  linkedAccounts: LinkedAccount[]
}

export function ConnectedAccounts({ availableProviders, linkedAccounts }: ConnectedAccountsProps) {
  const router = useRouter()
  const [pending, setPending] = useState<SocialProvider | null>(null)

  if (availableProviders.length === 0) return null

  // Never let the user remove their last way to sign in.
  const canUnlink = linkedAccounts.length > 1

  async function connect(provider: SocialProvider) {
    setPending(provider)
    const { error } = await authClient.linkSocial({ provider, callbackURL: '/settings' })
    if (error) {
      toast.error(error.message ?? `Could not connect ${providerLabel(provider)}.`)
      setPending(null)
    }
  }

  async function disconnect(provider: SocialProvider, accountId: string) {
    setPending(provider)
    const { error } = await authClient.unlinkAccount({ accountId })
    setPending(null)
    if (error) {
      toast.error(error.message ?? `Could not disconnect ${providerLabel(provider)}.`)
      return
    }
    toast.success(`${providerLabel(provider)} disconnected.`)
    await router.invalidate()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Connected accounts</CardTitle>
        <CardDescription>Sign in faster with an account you already have.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {availableProviders.map((provider) => {
          const Icon = ICONS[provider]
          const linked = linkedAccounts.find((item) => item.providerId === provider)
          return (
            <div
              key={provider}
              className="flex items-center justify-between gap-4 rounded-lg border p-3"
            >
              <div className="flex items-center gap-3">
                <Icon className="size-5" />
                <span className="font-medium text-sm">{providerLabel(provider)}</span>
                {linked ? <Badge variant="secondary">Connected</Badge> : null}
              </div>
              {linked ? (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!canUnlink || pending !== null}
                  title={canUnlink ? undefined : 'Add another sign-in method first'}
                  onClick={() => void disconnect(provider, linked.id)}
                >
                  Disconnect
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pending !== null}
                  onClick={() => void connect(provider)}
                >
                  Connect
                </Button>
              )}
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
