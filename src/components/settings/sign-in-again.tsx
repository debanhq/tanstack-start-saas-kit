import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useTranslations } from 'use-intl'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth/client'

/** Shown when an account without a password must sign in again before a sensitive change. */
export function SignInAgain() {
  const t = useTranslations('account.reauth')
  const tu = useTranslations('ui')
  const router = useRouter()

  async function signInAgain() {
    const { error } = await authClient.signOut()
    if (error) {
      toast.error(error.message ?? tu('signOutFailed'))
      return
    }
    await router.navigate({ to: '/login', search: { redirect: '/settings' } })
    await router.invalidate()
  }

  return (
    <Alert className="mt-4">
      <AlertDescription className="grid justify-items-start gap-3">
        {t('message')}
        <Button type="button" variant="outline" size="sm" onClick={() => void signInAgain()}>
          {t('button')}
        </Button>
      </AlertDescription>
    </Alert>
  )
}
