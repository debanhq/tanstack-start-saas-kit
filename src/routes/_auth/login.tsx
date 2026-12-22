import { createFileRoute, getRouteApi, Link, useHydrated, useRouter } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { useTranslations } from 'use-intl'
import { AuthCard } from '@/components/auth/auth-card'
import { SocialButtons } from '@/components/auth/social-buttons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { authClient } from '@/lib/auth/client'
import { oauthErrorKey } from '@/lib/auth/oauth-errors'
import { getTranslator } from '@/lib/i18n/translator'
import { useApiErrorMessage, useValidationMessage } from '@/lib/i18n/use-messages'
import { type FieldErrors, safeRedirectPath, signInSchema, validateForm } from '@/lib/validation'

const authRoute = getRouteApi('/_auth')

export const Route = createFileRoute('/_auth/login')({
  head: ({ match }) => ({
    meta: [{ title: getTranslator(match.context.locale)('meta.signIn') }],
  }),
  component: LoginPage,
})

function LoginPage() {
  const router = useRouter()
  const { providers } = authRoute.useLoaderData()
  const search = Route.useSearch()
  const redirectTo = safeRedirectPath(search.redirect)

  const t = useTranslations('auth')
  const apiError = useApiErrorMessage()
  const validationMessage = useValidationMessage()
  // Submitting before React hydrates would be a native form post, so wait for it.
  const hydrated = useHydrated()
  const [errors, setErrors] = useState<FieldErrors<{ email: string; password: string }>>({})
  const [formError, setFormError] = useState<string | null>(() => {
    const key = oauthErrorKey(search.error)
    return key ? t(`oauthErrors.${key}`) : null
  })
  const [pending, setPending] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const result = validateForm(signInSchema, Object.fromEntries(new FormData(event.currentTarget)))
    if (!result.success) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    setPending(true)

    const { error } = await authClient.signIn.email(result.data)
    if (error) {
      setFormError(apiError(error, t('signInFailed')))
      setPending(false)
      return
    }
    await router.navigate({ href: redirectTo, replace: true })
  }

  return (
    <AuthCard
      title={t('signInTitle')}
      description={t('signInDescription')}
      footer={
        <p>
          {t('noAccount')}{' '}
          <Link
            to="/signup"
            search={{ redirect: search.redirect }}
            className="text-foreground underline underline-offset-4"
          >
            {t('signUpLink')}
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
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              required
            />
            <FieldError>{validationMessage(errors.password)}</FieldError>
          </Field>
          <Button type="submit" disabled={!hydrated || pending}>
            {pending ? t('signingIn') : t('signIn')}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  )
}
