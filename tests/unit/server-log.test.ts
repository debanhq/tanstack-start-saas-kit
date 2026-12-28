import { DrizzleQueryError } from 'drizzle-orm/errors'
import { describe, expect, it, vi } from 'vitest'
import { redact, redactConsole } from '@/lib/server-log'

const queryError = () =>
  new DrizzleQueryError(
    'select * from "session" where "token" = ?',
    ['token-secret', 'ada@example.com'],
    new Error('no such table: session'),
  )

const print = (value: unknown) => String(redact(value))

describe('redact', () => {
  it('keeps what a query error says and where, without the values it ran with', () => {
    const text = print(queryError())

    expect(text).not.toMatch(/token-secret|ada@example\.com/)
    expect(text).toContain('DrizzleQueryError: Failed query: select * from "session"')
    expect(text).toContain('params: [redacted]')
    expect(text).toContain('Caused by: Error: no such table: session')
    expect(text).toMatch(/\n\s+at /)
  })

  it('cleans a query error that is the cause of another error', () => {
    const error = Object.assign(new Error('Failed to get session', { cause: queryError() }), {
      status: 'INTERNAL_SERVER_ERROR',
    })
    const text = print(error)

    expect(text).not.toContain('token-secret')
    expect(text).toContain('Failed to get session [INTERNAL_SERVER_ERROR]')
    expect(text).toContain('Caused by: DrizzleQueryError')
  })

  it('cleans errors inside arrays, objects and aggregate errors', () => {
    const value = {
      attempts: [queryError()],
      aggregate: new AggregateError([queryError()], 'both'),
    }

    expect(JSON.stringify(redact(value))).not.toContain('token-secret')
  })

  it.each([queryError().message, `Error: Failed query: x\n  params: [ 'token-secret' ]`])(
    'cleans a query error already turned into text',
    (text) => {
      expect(print(text)).not.toContain('token-secret')
    },
  )

  it('removes database credentials and the auth token', () => {
    const text = redact(
      new TypeError('bad URL https://user:pw-secret@db.example.com (Bearer env-secret)'),
      { url: 'libsql://db.example.com', authToken: 'env-secret' },
    )

    expect(text).not.toMatch(/pw-secret|env-secret/)
  })

  it('leaves everything else as it was', () => {
    const date = new Date()
    const values = ['[health] ok', 3, null, undefined, date, { provider: 'github', ids: [1] }]

    expect(values.map((value) => redact(value))).toEqual(values)
  })

  it('stops at circular references', () => {
    const value: Record<string, unknown> = {}
    value.self = value
    const error = new Error('loop')
    error.cause = error

    expect(redact(value)).toEqual({ self: '[circular]' })
    expect(print(error)).toContain('[circular]')
  })
})

describe('redactConsole', () => {
  it('cleans every argument of every method', () => {
    const write = { debug: vi.fn(), info: vi.fn(), log: vi.fn(), warn: vi.fn(), error: vi.fn() }
    const target = { ...write }
    redactConsole(target)

    for (const method of Object.keys(write) as (keyof typeof write)[]) {
      target[method]('failed:', queryError())

      expect(write[method]).toHaveBeenCalledOnce()
      expect(write[method].mock.calls[0]?.join(' ')).not.toContain('token-secret')
    }
  })
})
