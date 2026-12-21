import { defineConfig } from '@playwright/test'
import baseConfig from './playwright.config'

/** Regenerates the README screenshots in docs/screenshots: `npm run screenshots`. */
export default defineConfig({
  ...baseConfig,
  testDir: './scripts/screenshots',
  fullyParallel: false,
  retries: 0,
  reporter: 'list',
  projects: [
    {
      name: 'screenshots',
      use: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 },
    },
  ],
})
