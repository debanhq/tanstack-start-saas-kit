import { db } from '@/db/index.server'
import { env } from '@/lib/env.server'
import { createAuth } from './create-auth'

export const auth = createAuth({ db, env })
