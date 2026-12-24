/**
 * First-run setup: creates `.env` from `.env.example` with a fresh
 * BETTER_AUTH_SECRET, then applies database migrations.
 *
 *   npm run setup
 */
import { execSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { DEV_SECRET_PREFIX } from '../src/lib/production-defaults'

const ENV_FILE = '.env'

if (existsSync(ENV_FILE)) {
  console.info(`• ${ENV_FILE} already exists, leaving it untouched.`)
} else {
  copyFileSync('.env.example', ENV_FILE)
  // The prefix marks it as a development secret: a production server refuses to start on it.
  const secret = `${DEV_SECRET_PREFIX}${randomBytes(32).toString('base64url')}`
  const contents = readFileSync(ENV_FILE, 'utf8').replace(
    /^BETTER_AUTH_SECRET=.*$/m,
    `BETTER_AUTH_SECRET=${secret}`,
  )
  writeFileSync(ENV_FILE, contents)
  console.info(`• Created ${ENV_FILE} with a generated BETTER_AUTH_SECRET.`)
}

console.info('• Applying database migrations…')
execSync('npm run db:migrate', { stdio: 'inherit' })

console.info('\n✔ Setup complete. Run `npm run dev` and open http://localhost:3000')
