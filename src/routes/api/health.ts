import { createFileRoute } from '@tanstack/react-router'
import { db } from '@/db/index.server'
import { checkDatabase } from '@/server/health.server'

/**
 * Health check for load balancers and uptime monitors. Returns 503 when the database
 * is unreachable or has not been migrated to the schema this build expects.
 */
export const Route = createFileRoute('/api/health')({
  server: {
    handlers: {
      GET: async () => {
        const health = await checkDatabase(db)
        if (health.ok) return Response.json({ status: 'ok' })
        return Response.json({ status: 'error', reason: health.reason }, { status: 503 })
      },
    },
  },
})
