import {
  type ErrorComponentProps,
  Link,
  rootRouteId,
  useMatch,
  useRouter,
} from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

export function DefaultCatchBoundary({ error }: ErrorComponentProps) {
  const router = useRouter()
  const isRoot = useMatch({ strict: false, select: (match) => match.id === rootRouteId })

  console.error(error)

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="font-semibold text-xl">Something went wrong</h1>
      <p className="max-w-md text-muted-foreground text-sm">
        {import.meta.env.DEV && error instanceof Error
          ? error.message
          : 'An unexpected error occurred. Please try again.'}
      </p>
      <div className="flex gap-2">
        <Button onClick={() => router.invalidate()}>Try again</Button>
        {isRoot ? (
          <Button variant="outline" asChild>
            <Link to="/">Home</Link>
          </Button>
        ) : (
          <Button variant="outline" onClick={() => router.history.back()}>
            Go back
          </Button>
        )}
      </div>
    </div>
  )
}
