import { createFileRoute, getRouteApi, Link, useRouter } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { AuthCard } from '@/components/auth/auth-card'
import { SocialButtons } from '@/components/auth/social-buttons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { authClient } from '@/lib/auth/client'
import { oauthErrorMessage } from '@/lib/auth/oauth-errors'
import { type FieldErrors, safeRedirectPath, signInSchema, validateForm } from '@/lib/validation'

const authRoute = getRouteApi('/_auth')

export const Route = createFileRoute('/_auth/login')({
  head: () => ({ meta: [{ title: 'Sign in' }] }),
  component: LoginPage,
})

function LoginPage() {
  const router = useRouter()
  const { providers } = authRoute.useLoaderData()
  const search = Route.useSearch()
  const redirectTo = safeRedirectPath(search.redirect)

  const [errors, setErrors] = useState<FieldErrors<{ email: string; password: string }>>({})
  const [formError, setFormError] = useState<string | null>(() => oauthErrorMessage(search.error))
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
      setFormError(error.message ?? 'Unable to sign in. Please try again.')
      setPending(false)
      return
    }
    await router.navigate({ href: redirectTo, replace: true })
  }

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to your account"
      footer={
        <p>
          Don&apos;t have an account?{' '}
          <Link
            to="/signup"
            search={{ redirect: search.redirect }}
            className="text-foreground underline underline-offset-4"
          >
            Sign up
          </Link>
        </p>
      }
    >
      <SocialButtons providers={providers} callbackURL={redirectTo} onError={setFormError} />
      <form onSubmit={onSubmit} noValidate>
        <FieldGroup>
          {formError ? (
            <Alert variant="destructive">
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              aria-invalid={Boolean(errors.email)}
              required
            />
            <FieldError>{errors.email}</FieldError>
          </Field>
          <Field data-invalid={Boolean(errors.password)}>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              required
            />
            <FieldError>{errors.password}</FieldError>
          </Field>
          <Button type="submit" disabled={pending}>
            {pending ? 'Signing in…' : 'Sign in'}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  )
}
