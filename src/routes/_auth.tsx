import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { z } from 'zod'
import { Logo } from '@/components/logo'
import { safeRedirectPath } from '@/lib/validation'
import { getAuthProviders, getSession } from '@/server/session.functions'

const authSearchSchema = z.object({
  redirect: z.string().optional().catch(undefined),
  /** Set by Better Auth when an OAuth sign-in fails. */
  error: z.string().optional().catch(undefined),
})

/** Pathless layout for sign-in/sign-up. Signed-in users are sent straight to the app. */
export const Route = createFileRoute('/_auth')({
  validateSearch: authSearchSchema,
  beforeLoad: async ({ search }) => {
    const session = await getSession()
    if (session) throw redirect({ href: safeRedirectPath(search.redirect) })
  },
  loader: async () => ({ providers: await getAuthProviders() }),
  component: AuthLayout,
})

function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-muted/30 p-4">
      <Logo />
      <Outlet />
    </div>
  )
}
