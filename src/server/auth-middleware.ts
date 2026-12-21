import { createMiddleware } from '@tanstack/react-start'
import { getRequestHeaders, setResponseStatus } from '@tanstack/react-start/server'
import { auth } from '@/lib/auth/auth.server'

/**
 * Loads the Better Auth session and rejects anonymous requests.
 * Attach to every server function that reads or writes private data:
 * route guards (`beforeLoad`) are UX, this is the security boundary.
 */
export const authMiddleware = createMiddleware({ type: 'function' }).server(async ({ next }) => {
  const session = await auth.api.getSession({ headers: getRequestHeaders() })
  if (!session) {
    setResponseStatus(401)
    throw new Error('Unauthorized')
  }
  return next({ context: { session } })
})
