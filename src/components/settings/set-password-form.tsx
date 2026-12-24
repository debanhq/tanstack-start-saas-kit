import { useHydrated, useRouter } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { toast } from 'sonner'
import { useTranslations } from 'use-intl'
import { SignInAgain } from '@/components/settings/sign-in-again'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useValidationMessage } from '@/lib/i18n/use-messages'
import { type FieldErrors, setPasswordSchema, validateForm } from '@/lib/validation'
import { setPassword } from '@/server/account.functions'

type SetPasswordValues = { newPassword: string; confirmPassword: string }

const fields = [
  { name: 'newPassword', label: 'new' },
  { name: 'confirmPassword', label: 'confirm' },
] as const

/** Lets an OAuth-only account add email/password as a second way to sign in. */
export function SetPasswordForm({ email }: { email: string }) {
  const t = useTranslations('account.password')
  const validationMessage = useValidationMessage()
  const router = useRouter()
  // Submitting before React hydrates would be a native form post, so wait for it.
  const hydrated = useHydrated()
  const [errors, setErrors] = useState<FieldErrors<SetPasswordValues>>({})
  const [pending, setPending] = useState(false)
  const [needsSignIn, setNeedsSignIn] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const result = validateForm(setPasswordSchema, Object.fromEntries(new FormData(form)))
    if (!result.success) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    setPending(true)
    try {
      const { ok } = await setPassword({ data: result.data })
      if (!ok) {
        setNeedsSignIn(true)
        setPending(false)
        return
      }
    } catch (error) {
      toast.error(error instanceof Error && error.message ? error.message : t('setFailed'))
      setPending(false)
      return
    }
    setPending(false)
    form.reset()
    toast.success(t('setDone'))
    await router.invalidate()
  }

  return (
    <Card>
      <form method="post" onSubmit={onSubmit} noValidate>
        <CardHeader>
          <CardTitle>{t('title')}</CardTitle>
          <CardDescription>{t('setDescription', { email })}</CardDescription>
        </CardHeader>
        <CardContent className="py-6">
          <FieldGroup>
            {fields.map((field) => (
              <Field key={field.name} data-invalid={Boolean(errors[field.name])}>
                <FieldLabel htmlFor={field.name}>{t(field.label)}</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors[field.name])}
                  required
                />
                <FieldError>{validationMessage(errors[field.name])}</FieldError>
              </Field>
            ))}
          </FieldGroup>
          {needsSignIn ? <SignInAgain /> : null}
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" disabled={!hydrated || pending}>
            {pending ? t('setting') : t('set')}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
