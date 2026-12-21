import { createFileRoute } from '@tanstack/react-router'
import { sql } from 'drizzle-orm'
import { db } from '@/db/index.server'

/** Liveness + database check for load balancers and uptime monitors. */
export const Route = createFileRoute('/api/health')({
  server: {
    handlers: {
      GET: async () => {
        try {
          await db.run(sql`select 1`)
          return Response.json({ status: 'ok' })
        } catch (error) {
          console.error('[health] database check failed', error)
          return Response.json({ status: 'error' }, { status: 503 })
        }
      },
    },
  },
})
