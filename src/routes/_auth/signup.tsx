import { createFileRoute, getRouteApi, Link, useHydrated, useRouter } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { useTranslations } from 'use-intl'
import { AuthCard } from '@/components/auth/auth-card'
import { SocialButtons } from '@/components/auth/social-buttons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { authClient } from '@/lib/auth/client'
import { PASSWORD_MIN_LENGTH } from '@/lib/auth/constants'
import { getTranslator } from '@/lib/i18n/translator'
import { useApiErrorMessage, useValidationMessage } from '@/lib/i18n/use-messages'
import { type FieldErrors, safeRedirectPath, signUpSchema, validateForm } from '@/lib/validation'

const authRoute = getRouteApi('/_auth')

export const Route = createFileRoute('/_auth/signup')({
  head: ({ match }) => ({
    meta: [{ title: getTranslator(match.context.locale)('meta.signUp') }],
  }),
  component: SignUpPage,
})

type SignUpValues = { name: string; email: string; password: string }

function SignUpPage() {
  const router = useRouter()
  const { providers } = authRoute.useLoaderData()
  const search = Route.useSearch()
  const redirectTo = safeRedirectPath(search.redirect)

  const t = useTranslations('auth')
  const apiError = useApiErrorMessage()
  const validationMessage = useValidationMessage()
  // Submitting before React hydrates would be a native form post, so wait for it.
  const hydrated = useHydrated()
  const [errors, setErrors] = useState<FieldErrors<SignUpValues>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const result = validateForm(signUpSchema, Object.fromEntries(new FormData(event.currentTarget)))
    if (!result.success) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    setPending(true)

    const { error } = await authClient.signUp.email(result.data)
    if (error) {
      setFormError(apiError(error, t('signUpFailed')))
      setPending(false)
      return
    }
    await router.navigate({ href: redirectTo, replace: true })
  }

  return (
    <AuthCard
      title={t('signUpTitle')}
      description={t('signUpDescription')}
      footer={
        <p>
          {t('haveAccount')}{' '}
          <Link
            to="/login"
            search={{ redirect: search.redirect }}
            className="text-foreground underline underline-offset-4"
          >
            {t('signInLink')}
          </Link>
        </p>
      }
    >
      <SocialButtons providers={providers} callbackURL={redirectTo} onError={setFormError} />
      <form method="post" onSubmit={onSubmit} noValidate>
        <FieldGroup>
          {formError ? (
            <Alert variant="destructive">
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor="name">{t('name')}</FieldLabel>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              placeholder={t('namePlaceholder')}
              aria-invalid={Boolean(errors.name)}
              required
            />
            <FieldError>{validationMessage(errors.name)}</FieldError>
          </Field>
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="email">{t('email')}</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder={t('emailPlaceholder')}
              aria-invalid={Boolean(errors.email)}
              required
            />
            <FieldError>{validationMessage(errors.email)}</FieldError>
          </Field>
          <Field data-invalid={Boolean(errors.password)}>
            <FieldLabel htmlFor="password">{t('password')}</FieldLabel>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              required
            />
            {errors.password ? (
              <FieldError>{validationMessage(errors.password)}</FieldError>
            ) : (
              <FieldDescription>{t('passwordHint', { min: PASSWORD_MIN_LENGTH })}</FieldDescription>
            )}
          </Field>
          <Button type="submit" disabled={!hydrated || pending}>
            {pending ? t('creatingAccount') : t('createAccount')}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  )
}
