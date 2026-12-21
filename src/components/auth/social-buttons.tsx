import { useState } from 'react'
import { useTranslations } from 'use-intl'
import { GitHubIcon, GoogleIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { FieldSeparator } from '@/components/ui/field'
import { authClient } from '@/lib/auth/client'
import { oauthErrorCallbackURL } from '@/lib/auth/oauth-errors'
import type { SocialProvider } from '@/lib/auth/providers'
import { useApiErrorMessage } from '@/lib/i18n/use-messages'

const PROVIDER_META: Record<SocialProvider, { label: string; Icon: typeof GitHubIcon }> = {
  github: { label: 'GitHub', Icon: GitHubIcon },
  google: { label: 'Google', Icon: GoogleIcon },
}

type SocialButtonsProps = {
  providers: SocialProvider[]
  /** Where to land after a successful OAuth round-trip. */
  callbackURL: string
  onError: (message: string) => void
}

/** Renders nothing when no OAuth provider is configured. */
export function SocialButtons({ providers, callbackURL, onError }: SocialButtonsProps) {
  const t = useTranslations('auth')
  const apiError = useApiErrorMessage()
  const [pending, setPending] = useState<SocialProvider | null>(null)

  if (providers.length === 0) return null

  async function signIn(provider: SocialProvider) {
    setPending(provider)
    const { error } = await authClient.signIn.social({
      provider,
      callbackURL,
      // Failed sign-ins land back on /login with ?error=…, keeping where the user was headed.
      errorCallbackURL: oauthErrorCallbackURL(callbackURL),
    })
    // On success the browser is redirected to the provider, so only errors land here.
    if (error) {
      onError(apiError(error, t('continueWithFailed', { provider: PROVIDER_META[provider].label })))
      setPending(null)
    }
  }

  return (
    <>
      <div className="grid gap-2">
        {providers.map((provider) => {
          const { label, Icon } = PROVIDER_META[provider]
          return (
            <Button
              key={provider}
              type="button"
              variant="outline"
              disabled={pending !== null}
              onClick={() => void signIn(provider)}
            >
              <Icon className="size-4" />
              {t('continueWith', { provider: label })}
            </Button>
          )
        })}
      </div>
      <FieldSeparator>{t('orContinueWithEmail')}</FieldSeparator>
    </>
  )
}
