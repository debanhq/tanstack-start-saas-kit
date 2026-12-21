import { useRouter } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { toast } from 'sonner'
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

const CONFIRMATION = 'delete my account'

export function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const router = useRouter()
  const [confirmation, setConfirmation] = useState('')
  const [pending, setPending] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const password = new FormData(event.currentTarget).get('password')
    setPending(true)
    const { error } = await authClient.deleteUser(
      hasPassword && typeof password === 'string' ? { password } : {},
    )
    if (error) {
      setPending(false)
      toast.error(
        error.message ?? 'Could not delete your account. Sign out and back in, then try again.',
      )
      return
    }
    toast.success('Your account has been deleted.')
    await router.navigate({ to: '/', replace: true })
    await router.invalidate()
  }

  return (
    <Card className="border-destructive/40">
      <CardHeader>
        <CardTitle>Delete account</CardTitle>
        <CardDescription>
          Permanently delete your account and all associated data. This cannot be undone.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Dialog onOpenChange={() => setConfirmation('')}>
          <DialogTrigger asChild>
            <Button variant="destructive">Delete account</Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={onSubmit} className="grid gap-6">
              <DialogHeader>
                <DialogTitle>Delete your account?</DialogTitle>
                <DialogDescription>
                  All of your data will be removed immediately. This action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <FieldGroup>
                {hasPassword ? (
                  <Field>
                    <FieldLabel htmlFor="delete-password">Password</FieldLabel>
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
                    Type <span className="font-mono">{CONFIRMATION}</span> to confirm
                  </FieldLabel>
                  <Input
                    id="delete-confirmation"
                    value={confirmation}
                    onChange={(event) => setConfirmation(event.target.value)}
                    autoComplete="off"
                  />
                  <FieldDescription>This permanently removes your account.</FieldDescription>
                </Field>
              </FieldGroup>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </DialogClose>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={pending || confirmation.trim().toLowerCase() !== CONFIRMATION}
                >
                  {pending ? 'Deleting…' : 'Delete account'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
