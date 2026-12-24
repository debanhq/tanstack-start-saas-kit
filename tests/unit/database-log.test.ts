import { describe, expect, it } from 'vitest'
import { describeDatabase, describeError } from '../../scripts/database-log.mjs'

describe('describeDatabase', () => {
  it.each([
    ['libsql://app-org.turso.io?authToken=secret', 'app-org.turso.io'],
    ['postgresql://user:secret@db.example.com:5432/app?sslmode=require', 'db.example.com'],
    ['file:/data/app.db?authToken=secret', 'the SQLite file /data/app.db'],
    [':memory:', 'an in-memory database'],
    ['not a url', 'the configured database'],
  ])('names only the host or file of %s', (url, expected) => {
    expect(describeDatabase(url)).toBe(expected)
  })
})

describe('describeError', () => {
  it('removes the URL, its credentials and the auth token', () => {
    const url = 'libsql://user:pw-secret@db.example.com?authToken=url-secret'
    const text = describeError(
      new Error(`cannot open ${url} with env-secret (retry: //user:pw-secret@db.example.com)`),
      url,
      'env-secret',
    )

    expect(text).not.toMatch(/pw-secret|url-secret|env-secret/)
    expect(text).toContain('cannot open')
  })
})
