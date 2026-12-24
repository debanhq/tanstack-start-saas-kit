import { useRouter } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { toast } from 'sonner'
import { useTranslations } from 'use-intl'
import { SignInAgain } from '@/components/settings/sign-in-again'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { authClient } from '@/lib/auth/client'
import { useApiErrorMessage } from '@/lib/i18n/use-messages'

const CONFIRMATION = 'delete my account'

export function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const t = useTranslations('account.delete')
  const tu = useTranslations('ui')
  const apiError = useApiErrorMessage()
  const router = useRouter()
  const [confirmation, setConfirmation] = useState('')
  const [pending, setPending] = useState(false)
  const [needsSignIn, setNeedsSignIn] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const password = new FormData(event.currentTarget).get('password')
    setPending(true)
    const { error } = await authClient.deleteUser(
      hasPassword && typeof password === 'string' ? { password } : {},
    )
    if (error) {
      setPending(false)
      // Shown in the dialog: a toast action cannot be clicked while a modal is open.
      if (error.code === 'REAUTH_REQUIRED') {
        setNeedsSignIn(true)
        return
      }
      toast.error(apiError(error, t('failed')))
      return
    }
    toast.success(t('deleted'))
    await router.navigate({ to: '/', replace: true })
    await router.invalidate()
  }

  return (
    <Card className="border-destructive/40">
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <Dialog
          onOpenChange={() => {
            setConfirmation('')
            setNeedsSignIn(false)
          }}
        >
          <DialogTrigger asChild>
            <Button variant="destructive">{t('button')}</Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={onSubmit} className="grid gap-6">
              <DialogHeader>
                <DialogTitle>{t('dialogTitle')}</DialogTitle>
                <DialogDescription>{t('dialogDescription')}</DialogDescription>
              </DialogHeader>
              <FieldGroup>
                {hasPassword ? (
                  <Field>
                    <FieldLabel htmlFor="delete-password">{t('password')}</FieldLabel>
                    <Input
                      id="delete-password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      required
                    />
                  </Field>
                ) : null}
                <Field>
                  <FieldLabel htmlFor="delete-confirmation">
                    {t.rich('confirmLabel', {
                      phrase: () => <span className="font-mono">{CONFIRMATION}</span>,
                    })}
                  </FieldLabel>
                  <Input
                    id="delete-confirmation"
                    value={confirmation}
                    onChange={(event) => setConfirmation(event.target.value)}
                    autoComplete="off"
                  />
                  <FieldDescription>{t('confirmHint')}</FieldDescription>
                </Field>
              </FieldGroup>
              {needsSignIn ? <SignInAgain /> : null}
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    {tu('cancel')}
                  </Button>
                </DialogClose>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={pending || confirmation.trim().toLowerCase() !== CONFIRMATION}
                >
                  {pending ? t('deleting') : t('button')}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
