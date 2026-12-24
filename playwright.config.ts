import { defineConfig, devices } from '@playwright/test'

const PORT = 3100
const BASE_URL = `http://localhost:${PORT}`

/**
 * E2E tests run against the production build with a fresh SQLite database,
 * so they exercise the same server output you deploy.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run build && tsx scripts/e2e-server.ts',
    url: `${BASE_URL}/api/health`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: {
      NODE_ENV: 'production',
      PORT: String(PORT),
      BETTER_AUTH_URL: BASE_URL,
      BETTER_AUTH_SECRET: 'e2e-only-secret-e2e-only-secret-e2e-only',
      // A production build on localhost: without this it refuses the development values.
      ALLOW_LOCALHOST_PRODUCTION: 'true',
      // Every test signs up from 127.0.0.1; the limiter would (correctly) block them.
      AUTH_RATE_LIMIT: 'false',
      // OAuth stays unconfigured so the tests also cover the hidden-buttons path.
      GITHUB_CLIENT_ID: '',
      GITHUB_CLIENT_SECRET: '',
      GOOGLE_CLIENT_ID: '',
      GOOGLE_CLIENT_SECRET: '',
    },
  },
})
