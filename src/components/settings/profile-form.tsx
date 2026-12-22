import { useHydrated, useRouter } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { toast } from 'sonner'
import { useTranslations } from 'use-intl'
import { UserAvatar } from '@/components/app/user-avatar'
import type { AppUser } from '@/components/app/user-menu'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { authClient } from '@/lib/auth/client'
import { useApiErrorMessage, useValidationMessage } from '@/lib/i18n/use-messages'
import { profileSchema, validateForm } from '@/lib/validation'

export function ProfileForm({ user }: { user: AppUser }) {
  const t = useTranslations('account.profile')
  const apiError = useApiErrorMessage()
  const validationMessage = useValidationMessage()
  const router = useRouter()
  // Submitting before React hydrates would be a native form post, so wait for it.
  const hydrated = useHydrated()
  const [error, setError] = useState<string | undefined>()
  const [pending, setPending] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = validateForm(
      profileSchema,
      Object.fromEntries(new FormData(event.currentTarget)),
    )
    if (!result.success) {
      setError(result.errors.name)
      return
    }
    setError(undefined)
    setPending(true)
    const { error: apiErr } = await authClient.updateUser({ name: result.data.name })
    setPending(false)
    if (apiErr) {
      toast.error(apiError(apiErr, t('failed')))
      return
    }
    toast.success(t('saved'))
    await router.invalidate()
  }

  return (
    <Card>
      <form method="post" onSubmit={onSubmit} noValidate>
        <CardHeader>
          <CardTitle>{t('title')}</CardTitle>
          <CardDescription>{t('description')}</CardDescription>
        </CardHeader>
        <CardContent className="py-6">
          <FieldGroup>
            <div className="flex items-center gap-4">
              <UserAvatar user={user} className="size-12" />
              <p className="text-muted-foreground text-sm">{t('avatarHint')}</p>
            </div>
            <Field data-invalid={Boolean(error)}>
              <FieldLabel htmlFor="name">{t('name')}</FieldLabel>
              <Input
                id="name"
                name="name"
                defaultValue={user.name}
                autoComplete="name"
                aria-invalid={Boolean(error)}
                required
              />
              <FieldError>{validationMessage(error)}</FieldError>
            </Field>
            <Field>
              <FieldLabel htmlFor="email">{t('email')}</FieldLabel>
              <Input id="email" value={user.email} disabled readOnly />
              <FieldDescription>{t('emailHint')}</FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" disabled={!hydrated || pending}>
            {pending ? t('saving') : t('save')}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
