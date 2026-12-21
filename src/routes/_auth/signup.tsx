import { createFileRoute, getRouteApi, Link, useRouter } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { AuthCard } from '@/components/auth/auth-card'
import { SocialButtons } from '@/components/auth/social-buttons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { authClient } from '@/lib/auth/client'
import { PASSWORD_MIN_LENGTH } from '@/lib/auth/constants'
import { type FieldErrors, safeRedirectPath, signUpSchema, validateForm } from '@/lib/validation'

const authRoute = getRouteApi('/_auth')

export const Route = createFileRoute('/_auth/signup')({
  head: () => ({ meta: [{ title: 'Create an account' }] }),
  component: SignUpPage,
})

type SignUpValues = { name: string; email: string; password: string }

function SignUpPage() {
  const router = useRouter()
  const { providers } = authRoute.useLoaderData()
  const search = Route.useSearch()
  const redirectTo = safeRedirectPath(search.redirect)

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
      setFormError(error.message ?? 'Unable to create your account. Please try again.')
      setPending(false)
      return
    }
    await router.navigate({ href: redirectTo, replace: true })
  }

  return (
    <AuthCard
      title="Create your account"
      description="Start building in under a minute"
      footer={
        <p>
          Already have an account?{' '}
          <Link
            to="/login"
            search={{ redirect: search.redirect }}
            className="text-foreground underline underline-offset-4"
          >
            Sign in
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
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor="name">Name</FieldLabel>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              placeholder="Ada Lovelace"
              aria-invalid={Boolean(errors.name)}
              required
            />
            <FieldError>{errors.name}</FieldError>
          </Field>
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
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              required
            />
            {errors.password ? (
              <FieldError>{errors.password}</FieldError>
            ) : (
              <FieldDescription>At least {PASSWORD_MIN_LENGTH} characters.</FieldDescription>
            )}
          </Field>
          <Button type="submit" disabled={pending}>
            {pending ? 'Creating account…' : 'Create account'}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  )
}
