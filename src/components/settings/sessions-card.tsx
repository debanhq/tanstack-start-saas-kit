import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { authClient } from '@/lib/auth/client'

export function SessionsCard({ activeSessions }: { activeSessions: number }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const otherSessions = Math.max(activeSessions - 1, 0)

  async function revokeOthers() {
    setPending(true)
    const { error } = await authClient.revokeOtherSessions()
    setPending(false)
    if (error) {
      toast.error(error.message ?? 'Could not sign out other sessions.')
      return
    }
    toast.success('Signed out of all other sessions.')
    await router.invalidate()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sessions</CardTitle>
        <CardDescription>
          {otherSessions === 0
            ? 'You are only signed in on this device.'
            : `You are signed in on ${otherSessions} other ${otherSessions === 1 ? 'device' : 'devices'}.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          variant="outline"
          disabled={pending || otherSessions === 0}
          onClick={() => void revokeOthers()}
        >
          Sign out other sessions
        </Button>
      </CardContent>
    </Card>
  )
}
