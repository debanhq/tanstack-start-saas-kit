import { env } from '@/lib/env.server'
import { createDb } from './client'

/** Shared database instance for server code (server functions, server routes, auth). */
export const db = createDb({ url: env.DATABASE_URL, authToken: env.DATABASE_AUTH_TOKEN })
