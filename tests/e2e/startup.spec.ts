import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { expect, test } from './fixtures'

/** Start the built server and wait until it exits or starts listening. */
async function startServer(env: Record<string, string>) {
  const server = spawn(process.execPath, ['.output/server/index.mjs'], {
    env: { PATH: process.env.PATH, PORT: '0', ...env },
  })
  let output = ''
  const exitCode = await new Promise<number | null | 'listening'>((resolve) => {
    const onData = (chunk: Buffer) => {
      output += chunk.toString()
      if (output.includes('Listening on')) resolve('listening')
    }
    server.stdout.on('data', onData)
    server.stderr.on('data', onData)
    server.on('close', resolve)
  })
  // Read the output only once the process is gone: stderr can arrive after "Listening on".
  const closed = server.exitCode === null ? once(server, 'close') : undefined
  server.kill()
  await closed
  return { exitCode, output }
}

const deployed = {
  BETTER_AUTH_URL: 'https://app.acme-crm.com',
  BETTER_AUTH_SECRET: 'Yc0mB1v9tq2mE8o4rKxWnZs6LhPdGfJa',
  DATABASE_URL: 'file:e2e-startup.db',
}

test('a deployment with a development secret refuses to start', async () => {
  const { exitCode, output } = await startServer({
    ...deployed,
    BETTER_AUTH_SECRET: 'dev-only-Yc0mB1v9tq2mE8o4rKxWnZs6LhPdGfJa',
  })

  expect(exitCode).toBe(1)
  expect(output).toContain('Refusing to start')
  expect(output).toContain('BETTER_AUTH_SECRET')
})

test('a build without NODE_ENV or secrets is still checked as production', async () => {
  const { exitCode, output } = await startServer({})

  expect(exitCode).toBe(1)
  expect(output).toContain('BETTER_AUTH_SECRET')
})

test('a complete production configuration starts', async () => {
  const { exitCode } = await startServer(deployed)

  expect(exitCode).toBe('listening')
})

test('a server that does not name its proxy header says so at start-up', async () => {
  const { exitCode, output } = await startServer(deployed)

  expect(exitCode).toBe('listening')
  expect(output).toContain('TRUSTED_IP_HEADER is not set')
})

test('a server that names its proxy header starts without that warning', async () => {
  const { exitCode, output } = await startServer({ ...deployed, TRUSTED_IP_HEADER: 'x-real-ip' })

  expect(exitCode).toBe('listening')
  expect(output).not.toContain('TRUSTED_IP_HEADER')
})
