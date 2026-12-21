/**
 * Starts the production build against a throwaway SQLite database for
 * Playwright. Run `npm run build` first (the Playwright config does this).
 */
import { execSync, spawn } from 'node:child_process'
import { rmSync } from 'node:fs'

const DB_FILE = 'e2e.db'

for (const suffix of ['', '-journal', '-shm', '-wal']) {
  rmSync(`${DB_FILE}${suffix}`, { force: true })
}

const env = { ...process.env, DATABASE_URL: `file:${DB_FILE}` }

execSync('node scripts/migrate.mjs', { stdio: 'inherit', env })

const server = spawn(process.execPath, ['.output/server/index.mjs'], { stdio: 'inherit', env })

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => server.kill(signal))
}
server.on('exit', (code) => process.exit(code ?? 0))
