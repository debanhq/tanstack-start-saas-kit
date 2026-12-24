import { parseServerEnv, runtimeEnv } from './env'

/** Validated server-side environment. Never import this file from client code. */
export const env = parseServerEnv(runtimeEnv())
