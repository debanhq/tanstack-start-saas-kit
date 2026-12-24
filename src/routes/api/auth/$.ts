import { createFileRoute } from '@tanstack/react-router'
import { handleAuthRequest } from '@/server/auth-handler.server'

/** Mounts every Better Auth endpoint under `/api/auth/*`. */
export const Route = createFileRoute('/api/auth/$')({
  server: {
    handlers: {
      GET: ({ request }) => handleAuthRequest(request),
      POST: ({ request }) => handleAuthRequest(request),
    },
  },
})
