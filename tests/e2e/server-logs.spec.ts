import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { rmSync } from 'node:fs'
import { expect, test } from './fixtures'

const ORIGIN = 'https://app.acme-crm.com'

/** Run `use` against a built server, then return everything the server printed. */
async function serverOutput(
  env: Record<string, string>,
  use: (url: string) => Promise<void>,
): Promise<string> {
  const server = spawn(process.execPath, ['.output/server/index.mjs'], {
    env: {
      PATH: process.env.PATH,
      PORT: '0',
      BETTER_AUTH_URL: ORIGIN,
      BETTER_AUTH_SECRET: 'Yc0mB1v9tq2mE8o4rKxWnZs6LhPdGfJa',
      ...env,
    },
  })
  let output = ''
  const url = await new Promise<string>((resolve, reject) => {
    const onData = (chunk: Buffer) => {
      output += chunk.toString()
      const port = output.match(/Listening on:? \S+:(\d+)/)?.[1]
      if (port) resolve(`http://localhost:${port}`)
    }
    server.stdout.on('data', onData)
    server.stderr.on('data', onData)
    server.on('close', () => reject(new Error(output)))
  })
  const closed = once(server, 'close')
  try {
    await use(url)
  } finally {
    server.kill()
    await closed
  }
  return output
}

test('a failed query is logged without the values it ran with', async () => {
  // Never migrated, so looking the user up fails.
  const file = 'e2e-logs.db'
  rmSync(file, { force: true })

  const output = await serverOutput({ DATABASE_URL: `file:${file}` }, async (url) => {
    const response = await fetch(`${url}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { origin: ORIGIN, 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'ada@example.com', password: 'correct-horse-battery' }),
    })
    expect(response.status).toBe(500)
  })

  expect(output).toContain('Failed query')
  expect(output).toContain('params: [redacted]')
  expect(output).not.toContain('ada@example.com')
})

test('a database error is logged without the credentials in its URL', async () => {
  const output = await serverOutput(
    {
      DATABASE_URL: 'libsql://someone:url-password@127.0.0.1:1',
      DATABASE_AUTH_TOKEN: 'env-auth-token',
    },
    async (url) => {
      expect((await fetch(`${url}/api/health`)).status).toBe(503)
    },
  )

  expect(output).toContain('database unreachable')
  expect(output).not.toMatch(/url-password|env-auth-token/)
})
