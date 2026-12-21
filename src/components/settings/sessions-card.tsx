import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'sonner'
import { useTranslations } from 'use-intl'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { authClient } from '@/lib/auth/client'
import { useApiErrorMessage } from '@/lib/i18n/use-messages'

export function SessionsCard({ activeSessions }: { activeSessions: number }) {
  const t = useTranslations('account.sessions')
  const apiError = useApiErrorMessage()
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const otherSessions = Math.max(activeSessions - 1, 0)

  async function revokeOthers() {
    setPending(true)
    const { error } = await authClient.revokeOtherSessions()
    setPending(false)
    if (error) {
      toast.error(apiError(error, t('revokeFailed')))
      return
    }
    toast.success(t('revoked'))
    await router.invalidate()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>
          {otherSessions === 0 ? t('onlyThisDevice') : t('otherDevices', { count: otherSessions })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          variant="outline"
          disabled={pending || otherSessions === 0}
          onClick={() => void revokeOthers()}
        >
          {t('revoke')}
        </Button>
      </CardContent>
    </Card>
  )
}
