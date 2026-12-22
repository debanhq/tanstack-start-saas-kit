import { useHydrated } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { toast } from 'sonner'
import { useTranslations } from 'use-intl'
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
import { authClient } from '@/lib/auth/client'
import { useApiErrorMessage, useValidationMessage } from '@/lib/i18n/use-messages'
import { changePasswordSchema, type FieldErrors, validateForm } from '@/lib/validation'

type PasswordValues = { currentPassword: string; newPassword: string; confirmPassword: string }

const fields = [
  { name: 'currentPassword', label: 'current', autoComplete: 'current-password' },
  { name: 'newPassword', label: 'new', autoComplete: 'new-password' },
  { name: 'confirmPassword', label: 'confirm', autoComplete: 'new-password' },
] as const

/** Change-password form. OAuth-only accounts get `SetPasswordForm` instead. */
export function PasswordForm() {
  const t = useTranslations('account.password')
  const apiError = useApiErrorMessage()
  const validationMessage = useValidationMessage()
  // Submitting before React hydrates would be a native form post, so wait for it.
  const hydrated = useHydrated()
  const [errors, setErrors] = useState<FieldErrors<PasswordValues>>({})
  const [pending, setPending] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const result = validateForm(changePasswordSchema, Object.fromEntries(new FormData(form)))
    if (!result.success) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    setPending(true)
    const { error } = await authClient.changePassword({
      currentPassword: result.data.currentPassword,
      newPassword: result.data.newPassword,
      revokeOtherSessions: true,
    })
    setPending(false)
    if (error) {
      toast.error(apiError(error, t('changeFailed')))
      return
    }
    form.reset()
    toast.success(t('changed'))
  }

  return (
    <Card>
      <form method="post" onSubmit={onSubmit} noValidate>
        <CardHeader>
          <CardTitle>{t('title')}</CardTitle>
          <CardDescription>{t('changeDescription')}</CardDescription>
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
                  autoComplete={field.autoComplete}
                  aria-invalid={Boolean(errors[field.name])}
                  required
                />
                <FieldError>{validationMessage(errors[field.name])}</FieldError>
              </Field>
            ))}
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" disabled={!hydrated || pending}>
            {pending ? t('updating') : t('update')}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
