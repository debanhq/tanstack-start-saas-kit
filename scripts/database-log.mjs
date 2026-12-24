/**
 * Database URLs carry credentials (`user:password@`, `?authToken=`), so logs never print
 * one. Plain JavaScript: scripts/migrate.mjs and src/db/client.ts both use it.
 */
import { inspect } from 'node:util'

/** Where the database is, without anything secret: the host name, or the SQLite file. */
export function describeDatabase(url) {
  if (url === ':memory:') return 'an in-memory database'
  if (url.startsWith('file:')) return `the SQLite file ${url.slice(5).split(/[?#]/)[0]}`
  try {
    return new URL(url).hostname || 'the configured database'
  } catch {
    return 'the configured database'
  }
}

/** An error as text for the log, with the URL's credentials and the auth token removed. */
export function describeError(error, url, authToken) {
  let text = typeof error === 'string' ? error : inspect(error)
  // Drivers quote the URL they could not parse, so remove it as a whole.
  const wholeUrl = url.startsWith('file:') && !url.includes('?') ? undefined : url
  for (const secret of [wholeUrl, authToken]) {
    if (secret) text = text.replaceAll(secret, '***')
  }
  return text
    .replace(/\/\/[^/\s'"]*@/g, '//***@')
    .replace(/((?:auth_?token|password)=)[^&\s'"]+/gi, '$1***')
}
