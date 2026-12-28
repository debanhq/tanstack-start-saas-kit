/**
 * Keeps secrets out of server logs. A failed database query raises an error that quotes the
 * values it ran with (session tokens, email addresses, password hashes), and a driver error can
 * quote the database URL or its token. The app and its libraries print such errors with
 * `console`, so the server redacts there, once, rather than at every caller
 * (see src/server/redact-logs.ts).
 */
import { describeError } from '../../scripts/database-log.mjs'

export type LogSecrets = { url?: string; authToken?: string }

/** The end of a query error's message (and of its `inspect()` output): the values it ran with. */
const QUERY_VALUES = /\n[ \t]*params:[\s\S]*/

const METHODS = ['debug', 'info', 'log', 'warn', 'error'] as const

/**
 * A console argument that is safe to print. Errors become text made of their name, message, code
 * and stack frames, and the same for their causes: any other property is dropped, because it can
 * hold the query values too. Strings, arrays and plain objects are cleaned; the rest is unchanged.
 */
export function redact(value: unknown, secrets: LogSecrets = {}): unknown {
  const seen = new Set<object>()
  const hideDatabase = (text: string) => describeError(text, secrets.url ?? '', secrets.authToken)
  const clean = (text: string) => hideDatabase(text.replace(QUERY_VALUES, '\nparams: [redacted]'))

  function errorText(error: Error): string {
    if (seen.has(error)) return '[circular]'
    seen.add(error)
    const { code, status, errors } = error as Error & {
      code?: unknown
      status?: unknown
      errors?: unknown
    }
    const labels = [code, status].filter((label) => ['string', 'number'].includes(typeof label))
    // Some error classes (Drizzle's query error) never set `name`: use the class instead.
    const name = error.name === 'Error' ? error.constructor.name : error.name
    const head = `${name}: ${clean(error.message)}`
    // The stack repeats the message, values included: keep only its frames.
    const frames = (error.stack ?? '')
      .replace(error.message, '')
      .split('\n')
      .filter((line) => /^\s+at /.test(line))
      .map(hideDatabase)
    const causes = [error.cause, ...(Array.isArray(errors) ? errors : [])]
      .filter((cause) => cause !== undefined)
      .map((cause) => `Caused by: ${cause instanceof Error ? errorText(cause) : clean(`${cause}`)}`)
    return [labels.length ? `${head} [${labels.join(', ')}]` : head, ...frames, ...causes].join(
      '\n',
    )
  }

  function walk(item: unknown): unknown {
    if (typeof item === 'string') return clean(item)
    // Already cleaned part by part: cleaning the whole would cut it after the first query.
    if (item instanceof Error) return errorText(item)
    if (typeof item !== 'object' || item === null) return item
    const isArray = Array.isArray(item)
    const prototype = Object.getPrototypeOf(item)
    if (!isArray && prototype !== Object.prototype && prototype !== null) return item
    if (seen.has(item)) return '[circular]'
    seen.add(item)
    const result = isArray
      ? item.map(walk)
      : Object.fromEntries(Object.entries(item).map(([key, entry]) => [key, walk(entry)]))
    seen.delete(item)
    return result
  }

  return walk(value)
}

/** Redact everything written through `target` from now on. */
export function redactConsole(
  target: Pick<Console, (typeof METHODS)[number]>,
  secrets: LogSecrets = {},
): void {
  for (const method of METHODS) {
    const write = target[method].bind(target)
    target[method] = (...args: unknown[]) => write(...args.map((arg) => redact(arg, secrets)))
  }
}
