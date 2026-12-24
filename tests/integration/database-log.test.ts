import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createDb } from '@/db/client'

const TOKEN = 'secret-database-token-123'

/** Run the real migration script, as `npm run db:migrate` does. */
function migrate(url: string) {
  const result = spawnSync(process.execPath, ['scripts/migrate.mjs'], {
    env: { PATH: process.env.PATH, DATABASE_URL: url },
    encoding: 'utf8',
  })
  return { status: result.status, output: `${result.stdout}${result.stderr}` }
}

describe('database credentials stay out of the logs', () => {
  it('after a successful migration', () => {
    const directory = mkdtempSync(join(tmpdir(), 'kit-migrate-'))
    const { status, output } = migrate(`file:${join(directory, 'app.db')}?authToken=${TOKEN}`)
    rmSync(directory, { recursive: true, force: true })

    expect(status).toBe(0)
    expect(output).toContain('Migrations applied')
    expect(output).not.toContain(TOKEN)
  })

  it('when the migration cannot read the URL', () => {
    const { status, output } = migrate(`not a url ?authToken=${TOKEN}`)

    expect(status).toBe(1)
    expect(output).toContain('Migration failed')
    expect(output).not.toContain(TOKEN)
  })

  it('when the server cannot read the URL', () => {
    let message = ''
    try {
      createDb({ url: `not a url ?authToken=${TOKEN}` })
    } catch (error) {
      message = String(error instanceof Error ? (error.stack ?? error.message) : error)
    }

    expect(message).not.toBe('')
    expect(message).not.toContain(TOKEN)
  })
})
