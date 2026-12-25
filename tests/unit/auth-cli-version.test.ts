import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const readJson = (file: string) => JSON.parse(readFileSync(file, 'utf8'))

describe('npm run auth:generate', () => {
  it('runs the CLI release that matches the installed better-auth', () => {
    const { version } = readJson('package-lock.json').packages['node_modules/better-auth']

    expect(readJson('package.json').scripts['auth:generate']).toContain(`npx auth@${version} `)
  })
})
