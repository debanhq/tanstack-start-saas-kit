import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { AppHeader } from '@/components/app/app-header'
import { getSession } from '@/server/session.functions'

/**
 * Pathless layout for the signed-in app. This guard is for UX only: every server
 * function that touches private data must also use `authMiddleware`.
 */
export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ location }) => {
    const session = await getSession()
    if (!session) {
      throw redirect({ to: '/login', search: { redirect: location.href } })
    }
    return { session }
  },
  component: AppLayout,
})

function AppLayout() {
  const { session } = Route.useRouteContext()

  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <AppHeader user={session.user} />
      <main className="container mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
