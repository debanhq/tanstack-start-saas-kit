import { createAuthClient } from 'better-auth/react'

/** Browser-side Better Auth client. Uses the current origin as base URL. */
export const authClient = createAuthClient()
