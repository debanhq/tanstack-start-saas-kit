import { useRouter } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { toast } from 'sonner'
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
import { type FieldErrors, setPasswordSchema, validateForm } from '@/lib/validation'
import { setPassword } from '@/server/account.functions'

type SetPasswordValues = { newPassword: string; confirmPassword: string }

const fields = [
  { name: 'newPassword', label: 'New password' },
  { name: 'confirmPassword', label: 'Confirm new password' },
] as const

/** Lets an OAuth-only account add email/password as a second way to sign in. */
export function SetPasswordForm({ email }: { email: string }) {
  const router = useRouter()
  const [errors, setErrors] = useState<FieldErrors<SetPasswordValues>>({})
  const [pending, setPending] = useState(false)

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
      await setPassword({ data: result.data })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not set your password.')
      setPending(false)
      return
    }
    setPending(false)
    form.reset()
    toast.success('Password set. You can now also sign in with your email and password.')
    await router.invalidate()
  }

  return (
    <Card>
      <form onSubmit={onSubmit} noValidate>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>
            You sign in with an OAuth provider. Set a password to also sign in as {email}.
          </CardDescription>
        </CardHeader>
        <CardContent className="py-6">
          <FieldGroup>
            {fields.map((field) => (
              <Field key={field.name} data-invalid={Boolean(errors[field.name])}>
                <FieldLabel htmlFor={field.name}>{field.label}</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors[field.name])}
                  required
                />
                <FieldError>{errors[field.name]}</FieldError>
              </Field>
            ))}
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" disabled={pending}>
            {pending ? 'Saving…' : 'Set password'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
