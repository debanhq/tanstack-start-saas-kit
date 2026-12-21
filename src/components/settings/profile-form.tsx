import { useRouter } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { toast } from 'sonner'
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
import { profileSchema, validateForm } from '@/lib/validation'

export function ProfileForm({ user }: { user: AppUser }) {
  const router = useRouter()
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
    const { error: apiError } = await authClient.updateUser({ name: result.data.name })
    setPending(false)
    if (apiError) {
      toast.error(apiError.message ?? 'Could not update your profile.')
      return
    }
    toast.success('Profile updated.')
    await router.invalidate()
  }

  return (
    <Card>
      <form onSubmit={onSubmit} noValidate>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>How you appear across the app.</CardDescription>
        </CardHeader>
        <CardContent className="py-6">
          <FieldGroup>
            <div className="flex items-center gap-4">
              <UserAvatar user={user} className="size-12" />
              <p className="text-muted-foreground text-sm">
                Your avatar comes from your OAuth provider when available.
              </p>
            </div>
            <Field data-invalid={Boolean(error)}>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input
                id="name"
                name="name"
                defaultValue={user.name}
                autoComplete="name"
                aria-invalid={Boolean(error)}
                required
              />
              <FieldError>{error}</FieldError>
            </Field>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" value={user.email} disabled readOnly />
              <FieldDescription>
                Email changes are not supported in the free edition.
              </FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" disabled={pending}>
            {pending ? 'Saving…' : 'Save changes'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
