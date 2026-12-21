import { parseServerEnv } from './env'

/** Validated server-side environment. Never import this file from client code. */
export const env = parseServerEnv(process.env)
